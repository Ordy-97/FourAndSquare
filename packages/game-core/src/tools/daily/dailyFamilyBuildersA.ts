import type { Point } from '../../grid/index.js';
import { createPoint } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';
import {
  addRandomInactive,
  ptKey,
  randInt,
  tryPlaceDecoys,
  type CandidateSpec,
} from './dailyCandidateHelpers.js';

export { buildWideVisionCandidate } from './dailyFamilyBuildersWide.js';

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
