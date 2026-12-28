import type {
  BoardModifier,
  CustomObjective,
  LevelConfig,
  SquareSizesConfig,
} from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { createGrid, createPoint, isPointInBounds } from '../../grid/index.js';
import { detectNewSquares, isTiltedAllowed } from '../../squares/index.js';
import type { RandomPort } from '../../types.js';

export interface CandidateSpec {
  readonly nbRow: 6 | 7;
  readonly nbCol: 6 | 7;
  readonly totalPoint: number;
  readonly preList: readonly Point[];
  readonly inactiveDots?: readonly Point[];
  readonly pointToHit?: Point | null;
  readonly modifiers?: readonly BoardModifier[];
  readonly objective?: CustomObjective;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

export function ptKey(p: Point): string {
  return `${p.row},${p.col}`;
}

export function randInt(rng: RandomPort, min: number, max: number): number {
  return min + Math.floor(rng.next() * (max - min + 1));
}

export function pickRandom<T>(rng: RandomPort, list: readonly T[]): T | undefined {
  return list.length === 0 ? undefined : list[Math.floor(rng.next() * list.length)];
}

export function addUniquePts(
  target: Point[],
  used: Set<string>,
  pts: readonly Point[],
  size: number,
): void {
  for (const pt of pts) {
    if (!isPointInBounds(pt, size, size)) continue;
    const k = ptKey(pt);
    if (!used.has(k)) {
      used.add(k);
      target.push(pt);
    }
  }
}

export function hasInitialCompletedSquares(cfg: LevelConfig): boolean {
  const iceDots: Point[] = [];
  const neutralDots: Point[] = [];
  for (const m of cfg.modifiers ?? []) {
    if (m.type === 'ice') iceDots.push(...m.dots);
    if (m.type === 'neutral') neutralDots.push(...m.dots);
  }
  const preList = [
    ...cfg.preList,
    ...neutralDots.map((point) => ({ point, player: 'neutral' as const })),
  ];
  const grid = createGrid(cfg.nbRow, cfg.nbCol, [...cfg.inactiveDots, ...iceDots], preList);
  const allowTilted = isTiltedAllowed(cfg);
  return cfg.preList.some((pre) => {
    if (pre.player !== 'player1') return false;
    const sq = detectNewSquares(grid, pre.point, 'player1', {
      pointToHit: cfg.pointToHit ?? undefined,
      allowTilted,
      squareSizes: cfg.squareSizes,
    });
    return sq.some((s) => s.counted !== false);
  });
}

export function toCandidateLevelConfig(spec: CandidateSpec, coups: number): LevelConfig {
  return parseLevelConfig({
    nbRow: spec.nbRow,
    nbCol: spec.nbCol,
    only: true,
    iaLevel: 0,
    totalPoint: spec.totalPoint,
    coups,
    preList: spec.preList.map((point) => ({ point, player: 'player1' })),
    inactiveDots: spec.inactiveDots ?? [],
    pointToHit: spec.pointToHit ?? null,
    modifiers: spec.modifiers ?? [],
    objective: spec.objective,
    allowTilted: spec.allowTilted,
    squareSizes: spec.squareSizes,
    bonusPolicy: { allowed: 'none', pure: true, starsRequireNoBonus: true },
  });
}

export function canonicalBoardKey(spec: CandidateSpec): string {
  const sortPts = (pts?: readonly Point[]) => (pts ?? []).map(ptKey).sort().join(';');
  return `${spec.nbRow}:${spec.totalPoint}:${sortPts(spec.preList)}|I:${sortPts(spec.inactiveDots)}|H:${spec.pointToHit ? ptKey(spec.pointToHit) : ''}|M:${JSON.stringify(spec.modifiers ?? [])}|O:${JSON.stringify(spec.objective ?? null)}|T:${Boolean(spec.allowTilted)}|S:${JSON.stringify(spec.squareSizes ?? null)}`;
}

export function allGridCells(size: number): Point[] {
  const out: Point[] = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) out.push(createPoint(r, c));
  }
  return out;
}

export interface PlaceDecoysParams {
  readonly size: number;
  readonly preList: Point[];
  readonly used: Set<string>;
  readonly count: number;
  readonly squareSize: number;
  readonly rng: RandomPort;
  readonly extraBlocked?: Set<string>;
  readonly minGap?: number;
}

function markHalo(blocked: Set<string> | undefined, corners: readonly Point[], gap: number): void {
  if (!blocked || gap <= 0) return;
  for (const p of corners) {
    for (let dr = -gap; dr <= gap; dr += 1) {
      for (let dc = -gap; dc <= gap; dc += 1) blocked.add(`${p.row + dr},${p.col + dc}`);
    }
  }
}

function tryAddOneDecoy(p: PlaceDecoysParams): boolean {
  const maxR = p.size - 1 - p.squareSize;
  const r = randInt(p.rng, 0, maxR);
  const c = randInt(p.rng, 0, maxR);
  const s = p.squareSize;
  const corners = [
    createPoint(r, c),
    createPoint(r, c + s),
    createPoint(r + s, c),
    createPoint(r + s, c + s),
  ];
  const skip = randInt(p.rng, 0, 3);
  const closing = corners[skip];
  const needed = corners.filter((_, idx) => idx !== skip);
  if (!closing || p.extraBlocked?.has(ptKey(closing)) || p.used.has(ptKey(closing))) return false;
  if (needed.some((pt) => p.extraBlocked?.has(ptKey(pt)))) return false;
  const overlap = needed.filter((pt) => p.used.has(ptKey(pt))).length;
  if ((p.minGap ?? 0) > 0 ? overlap > 0 : overlap > 1) return false;
  addUniquePts(p.preList, p.used, needed, p.size);
  markHalo(p.extraBlocked, corners, p.minGap ?? 0);
  return true;
}

export function tryPlaceDecoys(params: PlaceDecoysParams): number {
  let placed = 0;
  for (let guard = 0; guard < 120 && placed < params.count; guard += 1) {
    if (tryAddOneDecoy(params)) placed += 1;
  }
  return placed;
}

export function addRandomInactive(
  size: number,
  reserved: Set<string>,
  count: number,
  rng: RandomPort,
): Point[] {
  const pool = allGridCells(size).filter((p) => !reserved.has(ptKey(p)));
  const out: Point[] = [];
  for (let i = 0; i < count && pool.length > 0; i += 1) {
    const pt = pool.splice(Math.floor(rng.next() * pool.length), 1)[0];
    if (pt) {
      out.push(pt);
      reserved.add(ptKey(pt));
    }
  }
  return out;
}
