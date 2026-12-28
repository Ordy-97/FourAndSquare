import type { Point } from '../../grid/index.js';
import { createPoint, isPointInBounds } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';
import {
  addRandomInactive,
  ptKey,
  randInt,
  tryPlaceDecoys,
  type CandidateSpec,
} from './dailyCandidateHelpers.js';

interface HubBuildCtx {
  readonly size: number;
  readonly rng: RandomPort;
  readonly preList: Point[];
  readonly used: Set<string>;
  readonly blocked: Set<string>;
}

function make2x3Coords(size: number, rng: RandomPort): Point[] {
  const horiz = rng.next() < 0.5;
  const r = randInt(rng, 0, horiz ? size - 2 : size - 3);
  const c = randInt(rng, 0, horiz ? size - 3 : size - 2);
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
  return pairs.map(([pr, pc]) => createPoint(pr ?? 0, pc ?? 0));
}

function wouldClose1x1(used: Set<string>, pt: Point): boolean {
  const dirs: readonly [number, number][] = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  return dirs.some(([dr, dc]) => {
    const a = `${pt.row + dr},${pt.col}`;
    const b = `${pt.row},${pt.col + dc}`;
    const d = `${pt.row + dr},${pt.col + dc}`;
    return used.has(a) && used.has(b) && used.has(d);
  });
}

function buildHubCluster(ctx: HubBuildCtx): void {
  const all = make2x3Coords(ctx.size, ctx.rng);
  const sh = [...all].sort(() => ctx.rng.next() - 0.5);
  const missingCount = randInt(ctx.rng, 2, 3);
  for (const p of sh.slice(missingCount)) {
    if (!wouldClose1x1(ctx.used, p)) {
      ctx.used.add(ptKey(p));
      ctx.preList.push(p);
    }
  }
  for (const p of sh.slice(0, missingCount)) ctx.blocked.add(ptKey(p));
}

export function buildClassicCandidate(
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const ctx: HubBuildCtx = { size, rng, preList: [], used: new Set(), blocked: new Set() };
  buildHubCluster(ctx);
  if (targetOpt === 5 || rng.next() < 0.6) buildHubCluster(ctx);
  tryPlaceDecoys({
    size,
    preList: ctx.preList,
    used: ctx.used,
    count: randInt(rng, 2, 4),
    squareSize: 1,
    rng,
    extraBlocked: ctx.blocked,
  });
  const totalPoint = targetOpt === 4 ? randInt(rng, 4, 6) : randInt(rng, 5, 7);
  return { nbRow: size, nbCol: size, totalPoint, preList: ctx.preList };
}

export function buildMazeCandidate(size: 6 | 7, targetOpt: 4 | 5, rng: RandomPort): CandidateSpec {
  const base = buildClassicCandidate(size, targetOpt, rng);
  const reserved = new Set(base.preList.map(ptKey));
  return { ...base, inactiveDots: addRandomInactive(size, reserved, randInt(rng, 5, 9), rng) };
}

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
