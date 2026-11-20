import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares, isSquareMatchingShape } from '../../squares/index.js';
import { computeMinPointsForSquares } from '../validator/minPoints.js';
import type { CombinationSearchState } from './solverUtils.js';
import {
  filterRelevantCandidateCells,
  searchCombinations,
  sortCellsByProximity,
  thawIceList,
} from './solverUtils.js';

export interface OptimalSolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly target: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly iceDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly allowTilted?: boolean;
}

function countUsableCells(grid: Grid): number {
  let count = 0;
  for (const row of grid.cells) {
    for (const cell of row) {
      if (cell === 'player1' || cell === 'neutral') count += 1;
    }
  }
  return count;
}

interface TargetEvalContext {
  readonly baseGrid: Grid;
  readonly target: number;
  readonly baseSquares: readonly Square[];
  readonly pointToHit: Point | null;
  readonly iceDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly allowTilted?: boolean;
}

function checkTargetAchieved(
  ctx: TargetEvalContext,
  squares: Square[],
  hadDouble: boolean,
): boolean {
  if (ctx.doubleSquare && !hadDouble) return false;
  if (ctx.shape) {
    const matching = squares.filter((s) =>
      isSquareMatchingShape(s, ctx.shape as 'tilted' | 'size3'),
    );
    const req = ctx.shapeCount ?? 1;
    return matching.length >= req && squares.length >= ctx.target;
  }
  return squares.length >= ctx.target;
}

function evaluatesToTarget(ctx: TargetEvalContext, combination: readonly Point[]): boolean {
  let grid = ctx.baseGrid;
  let remainingIce = ctx.iceDots ? [...ctx.iceDots] : [];
  const squares: Square[] = [...ctx.baseSquares];
  let hadDouble = false;

  for (const pt of combination) {
    if (remainingIce.some((d) => d.row === pt.row && d.col === pt.col)) {
      return false;
    }
    grid = setCell(grid, pt, 'player1');
    const newly = detectNewSquares(grid, pt, 'player1', {
      existingSquares: squares,
      pointToHit: ctx.pointToHit ?? undefined,
      allowTilted: ctx.allowTilted,
    });
    if (newly.length >= 2) hadDouble = true;
    squares.push(...newly);
    if (newly.length > 0 && remainingIce.length > 0) {
      remainingIce = thawIceList(newly, remainingIce);
    }
  }
  return checkTargetAchieved(ctx, squares, hadDouble);
}

function tryEvaluateOrder(ctx: TargetEvalContext, comb: readonly Point[]): boolean {
  if (evaluatesToTarget(ctx, comb)) return true;
  if (comb.length === 2 && comb[0] && comb[1]) {
    return evaluatesToTarget(ctx, [comb[1], comb[0]]);
  }
  return false;
}

function prepareCandidateCells(
  grid: Grid,
  free: readonly Point[],
  hit: Point | null,
  allowTilted?: boolean,
): { cells: readonly Point[]; hitMandatory: boolean } {
  const hitMandatory = Boolean(hit && grid.cells[hit.row]?.[hit.col] !== 'player1');
  const candidate = hitMandatory
    ? free.filter((p) => p.row !== hit?.row || p.col !== hit?.col)
    : free;
  const relevant = filterRelevantCandidateCells(candidate, grid, allowTilted);
  return { cells: sortCellsByProximity(relevant, hit), hitMandatory };
}

export function findOptimalSolutions(options: OptimalSolverOptions): {
  optimum: number;
  solutions: readonly (readonly Point[])[];
} {
  const { startGrid, freeCells, target, initialSquares = [], pointToHit = null, iceDots } = options;
  const evalCtx: TargetEvalContext = {
    baseGrid: startGrid,
    target,
    baseSquares: initialSquares,
    pointToHit,
    iceDots,
    shape: options.shape,
    shapeCount: options.shapeCount,
    doubleSquare: options.doubleSquare,
    allowTilted: options.allowTilted,
  };
  const { cells: sortedCells, hitMandatory } = prepareCandidateCells(
    startGrid,
    freeCells,
    pointToHit,
    options.allowTilted,
  );
  const currentUsable = countUsableCells(startGrid);
  const minPoints = computeMinPointsForSquares(target, startGrid.nbRow, startGrid.nbCol);
  const startK = Math.max(1, minPoints - currentUsable);

  for (let k = startK; k <= freeCells.length; k += 1) {
    const solutions: (readonly Point[])[] = [];
    const state: CombinationSearchState = {
      elements: sortedCells,
      k,
      check: (comb) => tryEvaluateOrder(evalCtx, comb),
      results: solutions,
    };
    const initialComb = hitMandatory && pointToHit ? [pointToHit] : [];
    searchCombinations(state, 0, initialComb);
    if (solutions.length > 0) return { optimum: k, solutions };
  }
  return { optimum: Number.POSITIVE_INFINITY, solutions: [] };
}
