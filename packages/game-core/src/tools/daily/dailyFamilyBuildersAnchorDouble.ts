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

interface AnchorDecoyCtx {
  readonly anchor: Point;
  readonly size: number;
  readonly preList: Point[];
  readonly used: Set<string>;
  readonly rng: RandomPort;
}

function addAnchorDecoys(ctx: AnchorDecoyCtx): void {
  const { anchor, size, preList, used, rng } = ctx;
  const quads = [
    [
      createPoint(anchor.row - 2, anchor.col),
      createPoint(anchor.row - 2, anchor.col + 2),
      createPoint(anchor.row, anchor.col + 2),
    ],
    [
      createPoint(anchor.row - 2, anchor.col),
      createPoint(anchor.row - 2, anchor.col - 2),
      createPoint(anchor.row, anchor.col - 2),
    ],
    [
      createPoint(anchor.row + 2, anchor.col),
      createPoint(anchor.row + 2, anchor.col + 2),
      createPoint(anchor.row, anchor.col + 2),
    ],
    [
      createPoint(anchor.row + 2, anchor.col),
      createPoint(anchor.row + 2, anchor.col - 2),
      createPoint(anchor.row, anchor.col - 2),
    ],
  ].filter((q) => q.every((p) => isPointInBounds(p, size, size)));
  const chosen = [...quads]
    .sort(() => rng.next() - 0.5)
    .slice(0, randInt(rng, 2, Math.min(3, quads.length)));
  // EXACTLY 2 outer corners per decoy quadrant => move 1 (anchor) scores 0 and activates them as 3-corner decoys!
  for (const q of chosen) {
    addUniquePts(preList, used, [...q].sort(() => rng.next() - 0.5).slice(0, 2), size);
  }
}

export function buildAnchorCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const ar = randInt(rng, 2, size - 3);
  const ac = randInt(rng, 2, size - 3);
  const anchor = createPoint(ar, ac);
  const preList: Point[] = [];
  const used = new Set<string>([ptKey(anchor)]);
  const horiz = rng.next() < 0.5;
  // Asymmetric cross-hub: 3 diagonals + 1 opposite axis (for opt=4) leaves a unique setup path
  const diags = [
    createPoint(ar - 1, ac - 1),
    createPoint(ar - 1, ac + 1),
    createPoint(ar + 1, ac - 1),
    createPoint(ar + 1, ac + 1),
  ].sort(() => rng.next() - 0.5);
  addUniquePts(preList, used, diags.slice(0, targetOpt === 4 ? 4 : 3), size);
  // Add decoy quadrants with 2 pre-placed outer corners so move 1 (anchor) activates them as +1 traps
  const oppSign = rng.next() < 0.5 ? 1 : -1;
  const extraAxis = horiz ? createPoint(ar + oppSign, ac) : createPoint(ar, ac + oppSign);
  used.add(ptKey(extraAxis));
  addAnchorDecoys({ anchor, size, preList, used, rng });
  return {
    nbRow: size,
    nbCol: size,
    totalPoint: targetOpt === 4 ? 4 : 4,
    preList,
    pointToHit: anchor,
  };
}

interface SkeletonCtx {
  readonly size: number;
  readonly rng: RandomPort;
  readonly preList: Point[];
  readonly used: Set<string>;
  readonly halo: Set<string>;
}

function add2x3Skeleton(ctx: SkeletonCtx, missingCount: number): void {
  for (let g = 0; g < 60; g += 1) {
    const horiz = ctx.rng.next() < 0.5;
    const r = randInt(ctx.rng, 0, horiz ? ctx.size - 2 : ctx.size - 3);
    const c = randInt(ctx.rng, 0, horiz ? ctx.size - 3 : ctx.size - 2);
    const pairs = horiz
      ? [
          [r, c],
          [r, c + 1],
          [r, c + 2],
          [r + 1, c],
          [r + 1, c + 1],
          [r + 1, c + 2],
        ]
      : [
          [r, c],
          [r + 1, c],
          [r + 2, c],
          [r, c + 1],
          [r + 1, c + 1],
          [r + 2, c + 1],
        ];
    const all = pairs.map(([pr, pc]) => createPoint(pr ?? 0, pc ?? 0));
    if (all.some((p) => ctx.halo.has(ptKey(p)) || ctx.used.has(ptKey(p)))) continue;
    const sh = [...all].sort(() => ctx.rng.next() - 0.5);
    addUniquePts(ctx.preList, ctx.used, sh.slice(missingCount), ctx.size);
    for (const p of all) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) ctx.halo.add(`${p.row + dr},${p.col + dc}`);
      }
    }
    return;
  }
}

export function buildDoubleStrikeCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const ctx: SkeletonCtx = { size, rng, preList: [], used: new Set(), halo: new Set() };
  const useTwo = rng.next() < 0.85;
  if (useTwo) {
    add2x3Skeleton(ctx, 2);
    add2x3Skeleton(ctx, targetOpt === 4 ? 2 : 3);
  } else {
    add2x3Skeleton(ctx, targetOpt === 4 ? 4 : 5);
  }
  tryPlaceDecoys({
    size,
    preList: ctx.preList,
    used: ctx.used,
    count: randInt(rng, 2, 3),
    squareSize: 1,
    rng,
    extraBlocked: ctx.halo,
  });
  return {
    nbRow: size,
    nbCol: size,
    totalPoint: useTwo ? 4 : 2,
    preList: ctx.preList,
    objective: { type: 'doubleSquare', count: useTwo ? 2 : 1 },
  };
}
