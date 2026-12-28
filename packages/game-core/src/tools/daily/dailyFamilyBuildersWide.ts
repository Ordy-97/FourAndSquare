import type { Point } from '../../grid/index.js';
import { createPoint, isPointInBounds } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';
import { ptKey, randInt, type CandidateSpec } from './dailyCandidateHelpers.js';

function wouldClose2x2(used: Set<string>, pt: Point): boolean {
  const dirs: readonly [number, number][] = [
    [-2, -2],
    [-2, 2],
    [2, -2],
    [2, 2],
  ];
  return dirs.some(
    ([dr, dc]) =>
      used.has(`${pt.row + dr},${pt.col}`) &&
      used.has(`${pt.row},${pt.col + dc}`) &&
      used.has(`${pt.row + dr},${pt.col + dc}`),
  );
}

function buildParityStride2Hub(
  size: 6 | 7,
  parity: 0 | 1,
  rng: RandomPort,
): {
  readonly preList: Point[];
  readonly used: Set<string>;
} {
  const preList: Point[] = [];
  const used = new Set<string>();
  const coords: number[] = [];
  for (let v = parity; v < size; v += 2) coords.push(v);
  const gridPts: Point[] = [];
  for (const r of coords) {
    for (const c of coords) gridPts.push(createPoint(r, c));
  }
  const sh = [...gridPts].sort(() => rng.next() - 0.5);
  const targetKeep = randInt(rng, 4, 5);
  for (const p of sh) {
    if (preList.length >= targetKeep) break;
    if (!wouldClose2x2(used, p)) {
      used.add(ptKey(p));
      preList.push(p);
    }
  }
  return { preList, used };
}

interface OppDecoyCtx {
  readonly size: 6 | 7;
  readonly oppParity: 0 | 1;
  readonly rng: RandomPort;
  readonly preList: Point[];
  readonly used: Set<string>;
}

function addDecoyFromOrigin(ctx: OppDecoyCtx, tl: Point): void {
  const { size, rng, preList, used } = ctx;
  const corners = [
    tl,
    createPoint(tl.row, tl.col + 2),
    createPoint(tl.row + 2, tl.col),
    createPoint(tl.row + 2, tl.col + 2),
  ].filter((p) => isPointInBounds(p, size, size));
  if (corners.length !== 4) return;
  for (const p of [...corners].sort(() => rng.next() - 0.5).slice(0, 3)) {
    if (!used.has(ptKey(p)) && !wouldClose2x2(used, p)) {
      used.add(ptKey(p));
      preList.push(p);
    }
  }
}

function addOppositeParityDecoys(ctx: OppDecoyCtx): void {
  const coords: number[] = [];
  for (let v = ctx.oppParity; v < ctx.size; v += 2) coords.push(v);
  const sqOrigins: Point[] = [];
  for (let i = 0; i < coords.length - 1; i += 1) {
    for (let j = 0; j < coords.length - 1; j += 1) {
      const r = coords[i];
      const c = coords[j];
      if (r !== undefined && c !== undefined) sqOrigins.push(createPoint(r, c));
    }
  }
  const limit = randInt(ctx.rng, 2, Math.min(3, sqOrigins.length));
  const chosen = [...sqOrigins].sort(() => ctx.rng.next() - 0.5).slice(0, limit);
  for (const tl of chosen) addDecoyFromOrigin(ctx, tl);
}

export function buildWideVisionCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const parity: 0 | 1 = rng.next() < 0.5 ? 0 : 1;
  const oppParity: 0 | 1 = parity === 0 ? 1 : 0;
  const { preList, used } = buildParityStride2Hub(size, parity, rng);
  addOppositeParityDecoys({ size, oppParity, rng, preList, used });
  const totalPoint = targetOpt === 4 ? randInt(rng, 4, 5) : randInt(rng, 5, 6);
  return { nbRow: size, nbCol: size, totalPoint, preList, squareSizes: { min: 2 } };
}
