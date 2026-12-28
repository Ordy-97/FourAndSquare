import type { Point } from '../../grid/index.js';
import { createPoint, isPointInBounds } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';
import {
  addUniquePts,
  ptKey,
  randInt,
  tryPlaceDecoys,
  type CandidateSpec,
} from './dailyCandidateHelpers.js';
import { buildClassicCandidate } from './dailyFamilyBuildersA.js';

const AIM_BIG_POINTS = { points: { '1': 1, '2': 3, '3': 6 } } as const;

function buildAimBigFallback(size: 6 | 7, targetOpt: 4 | 5, rng: RandomPort): CandidateSpec {
  const base = buildClassicCandidate(size, targetOpt, rng);
  return {
    ...base,
    totalPoint: targetOpt === 4 ? randInt(rng, 7, 10) : randInt(rng, 8, 12),
    squareSizes: AIM_BIG_POINTS,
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
  if (!sq2.every((p) => isPointInBounds(p, size, size))) {
    return buildAimBigFallback(size, targetOpt, rng);
  }
  addUniquePts(preList, used, sq3.slice(0, targetOpt === 4 ? 1 : 0), size);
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
  return { nbRow: size, nbCol: size, totalPoint: 9, preList, squareSizes: AIM_BIG_POINTS };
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
  addUniquePts(preList, used, sh.slice(0, targetOpt === 4 ? 2 : 1), size);
  tryPlaceDecoys({
    size,
    preList,
    used,
    count: randInt(rng, 2, 3),
    squareSize: 1,
    rng,
    extraBlocked: new Set<string>(all.map(ptKey)),
  });
  return { nbRow: size, nbCol: size, totalPoint: 6, preList, squareSizes: AIM_BIG_POINTS };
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
      squareSizes: AIM_BIG_POINTS,
    };
  }
  return rng.next() < 0.5
    ? buildDual2x2AimBig(size, targetOpt, rng)
    : build3x3Plus2x2AimBig(size, targetOpt, rng);
}
