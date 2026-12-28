import type { Point } from '../../grid/index.js';
import { createPoint } from '../../grid/index.js';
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

export { buildAimBigCandidate } from './dailyFamilyBuildersAimBig.js';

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
