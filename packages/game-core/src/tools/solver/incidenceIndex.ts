import { getSquareBasePoints, isSquareSizeAllowed, MIN_SQUARE_SIZE } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { createPoint, getCell } from '../../grid/index.js';
import { squareContainsGoldDot } from '../../modifiers/index.js';
import {
  createSquareCorners,
  createTiltedSquareCorners,
  isPointInSquare,
  makeSquareKey,
  makeTiltedSquareKey,
} from '../../squares/index.js';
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

interface SquareDescriptor {
  readonly key: string;
  readonly corners: readonly [Point, Point, Point, Point];
  readonly size: number;
  readonly isTilted: boolean;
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

function computeSquarePoints(desc: SquareDescriptor, opts: OptimalSolverOptions): number {
  const base = getSquareBasePoints(desc.size, opts.squareSizes);
  if (!opts.goldDots?.length) return base;
  const geom = {
    topLeft: desc.corners[0],
    size: desc.size,
    corners: desc.corners,
    isTilted: desc.isTilted,
  };
  const hasGold = opts.goldDots.some((g) => isPointInSquare(geom, g));
  return hasGold ? base * 2 : base;
}

function registerSquare(desc: SquareDescriptor, ctx: RegisterContext): void {
  if (ctx.existing.has(desc.key)) return;
  const hit = ctx.solverOpts.pointToHit;
  if (hit && !desc.corners.some((p) => p.row === hit.row && p.col === hit.col)) return;
  const needed = collectNeededCellIndices(desc.corners, ctx);
  if (!needed) return;
  const sqId = ctx.squares.length;
  ctx.squares.push({
    key: desc.key,
    points: computeSquarePoints(desc, ctx.solverOpts),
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

function collectAxisSquares(opts: OptimalSolverOptions, ctx: RegisterContext): void {
  const { nbRow, nbCol } = opts.startGrid;
  for (let r = 0; r < nbRow; r += 1) {
    for (let c = 0; c < nbCol; c += 1) {
      const tl = createPoint(r, c);
      const maxS = Math.min(nbRow - 1 - r, nbCol - 1 - c);
      for (let s = MIN_SQUARE_SIZE; s <= maxS; s += 1) {
        if (!isSquareSizeAllowed(s, opts.squareSizes)) continue;
        registerSquare(
          {
            key: makeSquareKey(tl, s),
            corners: createSquareCorners(tl, s),
            size: s,
            isTilted: false,
          },
          ctx,
        );
      }
    }
  }
}

function collectTiltedSquares(opts: OptimalSolverOptions, ctx: RegisterContext): void {
  const { nbRow, nbCol } = opts.startGrid;
  const maxDim = Math.max(nbRow, nbCol);
  for (let dr = 1; dr < maxDim; dr += 1) {
    for (let dc = 1; dc < maxDim; dc += 1) {
      if (dr + dc >= maxDim) continue;
      for (let r = 0; r + dr + dc < nbRow; r += 1) {
        for (let c = dr; c + dc < nbCol; c += 1) {
          const c0 = createPoint(r, c);
          registerSquare(
            {
              key: makeTiltedSquareKey(c0, dr, dc),
              corners: createTiltedSquareCorners(c0, dr, dc),
              size: Math.round(Math.hypot(dr, dc)),
              isTilted: true,
            },
            ctx,
          );
        }
      }
    }
  }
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
  collectAxisSquares(opts, ctx);
  if (opts.allowTilted) collectTiltedSquares(opts, ctx);
  return { cells, squares, cellToSquares, baseScore: computeBaseScore(opts) };
}
