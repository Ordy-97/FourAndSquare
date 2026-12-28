import type { Point } from '../../grid/index.js';
import { createPoint, isPointInBounds } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';
import {
  addUniquePts,
  allGridCells,
  pickRandom,
  ptKey,
  randInt,
  tryPlaceDecoys,
  type CandidateSpec,
} from './dailyCandidateHelpers.js';
import { buildClassicCandidate } from './dailyFamilyBuildersA.js';

export function pickHubInteriorPoints(preList: readonly Point[], size: number): Point[] {
  if (preList.length === 0) return allGridCells(size);
  const rows = preList.map((p) => p.row);
  const cols = preList.map((p) => p.col);
  const minR = Math.max(0, Math.min(...rows));
  const maxR = Math.min(size - 1, Math.max(...rows));
  const minC = Math.max(0, Math.min(...cols));
  const maxC = Math.min(size - 1, Math.max(...cols));
  return allGridCells(size).filter(
    (p) => p.row >= minR && p.row <= maxR && p.col >= minC && p.col <= maxC,
  );
}

export function pickIceCandidatesNearHub(preList: readonly Point[], size: number): Point[] {
  const used = new Set(preList.map(ptKey));
  return allGridCells(size).filter((p) => {
    if (used.has(ptKey(p))) return false;
    let adj = 0;
    for (const b of preList) {
      if (Math.abs(b.row - p.row) <= 1 && Math.abs(b.col - p.col) <= 1) adj += 1;
    }
    return adj >= 2;
  });
}

export function buildGoldRushCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const base = buildClassicCandidate(size, targetOpt, rng);
  const box = pickHubInteriorPoints(base.preList, size);
  const g1 = pickRandom(rng, box) ?? createPoint(2, 2);
  const g2 =
    pickRandom(
      rng,
      box.filter((p) => ptKey(p) !== ptKey(g1)),
    ) ?? createPoint(3, 3);
  return {
    ...base,
    totalPoint: targetOpt === 4 ? randInt(rng, 5, 7) : randInt(rng, 6, 8),
    modifiers: [{ type: 'gold', startsAtTurn: 1, dots: rng.next() < 0.5 ? [g1] : [g1, g2] }],
  };
}

function build3x3Plus2x2AimBig(size: 6 | 7, targetOpt: 4 | 5, rng: RandomPort): CandidateSpec {
  const preList: Point[] = [];
  const used = new Set<string>();
  const r = randInt(rng, 0, Math.max(0, size - 4));
  const c = randInt(rng, 0, Math.max(0, size - 6));
  const sq3 = [
    createPoint(r, c),
    createPoint(r, c + 3),
    createPoint(r + 3, c),
    createPoint(r + 3, c + 3),
  ];
  const sq2 = [
    createPoint(r, c + 3),
    createPoint(r, c + 5),
    createPoint(r + 2, c + 3),
    createPoint(r + 2, c + 5),
  ];
  const validSq2 = sq2.every((p) => isPointInBounds(p, size, size));
  if (validSq2) {
    const keep3 = targetOpt === 4 ? 1 : 0;
    addUniquePts(preList, used, sq3.slice(0, keep3), size);
    addUniquePts(preList, used, [createPoint(r, c + 5), createPoint(r + 2, c + 5)], size);
    const blocked = new Set<string>([...sq3, ...sq2].map(ptKey));
    tryPlaceDecoys({
      size,
      preList,
      used,
      count: randInt(rng, 2, 3),
      squareSize: 1,
      rng,
      extraBlocked: blocked,
      minGap: 1,
    });
    return {
      nbRow: size,
      nbCol: size,
      totalPoint: 9,
      preList,
      squareSizes: { points: { '1': 1, '2': 3, '3': 6 } },
    };
  }
  const base = buildClassicCandidate(size, targetOpt, rng);
  return {
    ...base,
    totalPoint: targetOpt === 4 ? randInt(rng, 7, 10) : randInt(rng, 8, 12),
    squareSizes: { points: { '1': 1, '2': 3, '3': 6 } },
  };
}

function buildDual2x2AimBig(size: 6 | 7, targetOpt: 4 | 5, rng: RandomPort): CandidateSpec {
  const preList: Point[] = [];
  const used = new Set<string>();
  const r = randInt(rng, 0, size - 3);
  const c = randInt(rng, 0, Math.max(0, size - 5));
  const all = [
    createPoint(r, c),
    createPoint(r, c + 2),
    createPoint(r + 2, c),
    createPoint(r + 2, c + 2),
    createPoint(r, c + 4),
    createPoint(r + 2, c + 4),
  ];
  const sh = [...all].sort(() => rng.next() - 0.5);
  const keep = targetOpt === 4 ? 2 : 1;
  addUniquePts(preList, used, sh.slice(0, keep), size);
  const blocked = new Set<string>(all.map(ptKey));
  tryPlaceDecoys({
    size,
    preList,
    used,
    count: randInt(rng, 2, 3),
    squareSize: 1,
    rng,
    extraBlocked: blocked,
  });
  return {
    nbRow: size,
    nbCol: size,
    totalPoint: 6,
    preList,
    squareSizes: { points: { '1': 1, '2': 3, '3': 6 } },
  };
}

export function buildAimBigCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  if (rng.next() < 0.65) {
    const base = buildClassicCandidate(size, targetOpt, rng);
    return {
      ...base,
      totalPoint: targetOpt === 4 ? randInt(rng, 9, 12) : randInt(rng, 10, 14),
      squareSizes: { points: { '1': 1, '2': 3, '3': 6 } },
    };
  }
  return rng.next() < 0.5
    ? buildDual2x2AimBig(size, targetOpt, rng)
    : build3x3Plus2x2AimBig(size, targetOpt, rng);
}

export function buildThawCandidate(size: 6 | 7, targetOpt: 4 | 5, rng: RandomPort): CandidateSpec {
  const base = buildClassicCandidate(size, targetOpt, rng);
  const pool = pickIceCandidatesNearHub(base.preList, size);
  const ice1 = pickRandom(rng, pool) ?? pickRandom(rng, allGridCells(size)) ?? createPoint(2, 2);
  const ice2 = pickRandom(
    rng,
    pool.filter((p) => ptKey(p) !== ptKey(ice1)),
  );
  const dots = ice2 && rng.next() < 0.3 ? [ice1, ice2] : [ice1];
  return { ...base, modifiers: [{ type: 'ice', startsAtTurn: 1, dots }] };
}

export function buildSharedStonesCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const base = buildClassicCandidate(size, targetOpt, rng);
  const shuffled = [...base.preList].sort(() => rng.next() - 0.5);
  const neutralCount = randInt(rng, 2, Math.min(3, Math.max(2, shuffled.length - 3)));
  return {
    ...base,
    preList: shuffled.slice(neutralCount),
    modifiers: [{ type: 'neutral', startsAtTurn: 1, dots: shuffled.slice(0, neutralCount) }],
  };
}

export function buildDiagonalCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const preList: Point[] = [];
  const used = new Set<string>();
  const blocked = new Set<string>();
  const r = randInt(rng, 0, size - 3);
  const c = randInt(rng, 1, size - 2);
  const tilted = [
    createPoint(r, c),
    createPoint(r + 1, c + 1),
    createPoint(r + 2, c),
    createPoint(r + 1, c - 1),
  ];
  const sh = [...tilted].sort(() => rng.next() - 0.5);
  const keep = targetOpt === 4 ? randInt(rng, 1, 2) : randInt(rng, 0, 1);
  addUniquePts(preList, used, sh.slice(0, keep), size);
  for (const p of sh.slice(keep)) blocked.add(ptKey(p));
  tryPlaceDecoys({
    size,
    preList,
    used,
    count: randInt(rng, 2, 4),
    squareSize: 1,
    rng,
    extraBlocked: blocked,
  });
  return {
    nbRow: size,
    nbCol: size,
    totalPoint: targetOpt === 4 ? randInt(rng, 3, 4) : randInt(rng, 4, 5),
    preList,
    allowTilted: true,
    objective: { type: 'shape', shape: 'tilted', count: 1 },
  };
}
