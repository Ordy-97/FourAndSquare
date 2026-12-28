import { getSquareBasePoints } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { getCell } from '../../grid/index.js';
import { squareContainsGoldDot } from '../../modifiers/index.js';
import { isPointInSquare } from '../../squares/index.js';
import {
  computeSquarePointsFromDesc,
  forEachAxisSquare,
  forEachTiltedSquare,
  type SquareDescriptor,
} from './incidenceHelpers.js';
import type { OptimalSolverOptions } from './optimalSolver.js';

export interface CandidateSquare {
  readonly key: string;
  readonly points: number;
  readonly isTilted: boolean;
  readonly isSize3: boolean;
  readonly missing: number;
}

export interface IncidenceIndex {
  readonly cells: readonly Point[];
  readonly squares: CandidateSquare[];
  readonly cellToSquares: readonly (readonly number[])[];
  readonly baseScore: number;
}

interface RegisterContext {
  readonly solverOpts: OptimalSolverOptions;
  readonly existing: Set<string>;
  readonly iceKeys: Set<string>;
  readonly cellMap: Map<string, number>;
  readonly squares: CandidateSquare[];
  readonly cellToSquares: number[][];
}

function collectNeededCellIndices(
  corners: readonly [Point, Point, Point, Point],
  ctx: RegisterContext,
): number[] | null {
  const needed: number[] = [];
  for (const pt of corners) {
    const cell = getCell(ctx.solverOpts.startGrid, pt);
    if (cell === 'player1' || cell === 'neutral') continue;
    const isUsable = cell === 'empty' || ctx.iceKeys.has(`${pt.row},${pt.col}`);
    if (!isUsable) return null;
    const idx = ctx.cellMap.get(`${pt.row},${pt.col}`);
    if (idx === undefined) return null;
    needed.push(idx);
  }
  return needed;
}

function registerSquare(desc: SquareDescriptor, ctx: RegisterContext): void {
  if (ctx.existing.has(desc.key)) return;
  const hit = ctx.solverOpts.pointToHit;
  if (hit && !desc.corners.some((p) => p.row === hit.row && p.col === hit.col)) return;
  const needed = collectNeededCellIndices(desc.corners, ctx);
  if (!needed) return;
  const opts = ctx.solverOpts;
  const geom = {
    topLeft: desc.corners[0],
    size: desc.size,
    corners: desc.corners,
    isTilted: desc.isTilted,
  };
  const hasGold = Boolean(
    opts.goldDots?.length && opts.goldDots.some((g) => isPointInSquare(geom, g)),
  );
  const sqId = ctx.squares.length;
  ctx.squares.push({
    key: desc.key,
    points: computeSquarePointsFromDesc(desc, opts, hasGold),
    isTilted: desc.isTilted,
    isSize3: !desc.isTilted && desc.size === 3,
    missing: needed.length,
  });
  for (const cellIdx of needed) ctx.cellToSquares[cellIdx]?.push(sqId);
}

function computeBaseScore(opts: OptimalSolverOptions): number {
  let pts = 0;
  for (const sq of opts.initialSquares ?? []) {
    if (sq.counted === false) continue;
    const base = getSquareBasePoints(sq.size, opts.squareSizes);
    const hasGold = Boolean(opts.goldDots?.length && squareContainsGoldDot(sq, opts.goldDots));
    pts += hasGold ? base * 2 : base;
  }
  return pts;
}

export function buildIncidenceIndex(
  opts: OptimalSolverOptions,
  cells: readonly Point[],
): IncidenceIndex {
  const iceKeys = new Set((opts.iceDots ?? []).map((p) => `${p.row},${p.col}`));
  const existing = new Set((opts.initialSquares ?? []).map((sq) => sq.key));
  const cellMap = new Map<string, number>();
  cells.forEach((p, idx) => cellMap.set(`${p.row},${p.col}`, idx));
  const squares: CandidateSquare[] = [];
  const cellToSquares: number[][] = cells.map(() => []);
  const ctx: RegisterContext = {
    solverOpts: opts,
    existing,
    iceKeys,
    cellMap,
    squares,
    cellToSquares,
  };
  forEachAxisSquare(opts, (desc) => registerSquare(desc, ctx));
  if (opts.allowTilted) forEachTiltedSquare(opts, (desc) => registerSquare(desc, ctx));
  return { cells, squares, cellToSquares, baseScore: computeBaseScore(opts) };
}
