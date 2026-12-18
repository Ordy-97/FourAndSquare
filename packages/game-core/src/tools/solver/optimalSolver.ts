import type { SquareSizesConfig } from '../../config/index.js';
import type { CellState, Grid, Point } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { computeMinPointsForSquares } from '../validator/minPoints.js';
import type { CombinationSearchState } from './solverUtils.js';
import {
  filterRelevantCandidateCells,
  searchCombinations,
  sortCellsByProximity,
} from './solverUtils.js';
import type { TargetEvalContext } from './targetEvaluator.js';
import { tryEvaluateOrder } from './targetEvaluator.js';

export interface OptimalSolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly target: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly iceDots?: readonly Point[];
  readonly goldDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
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

function createTargetEvalContext(options: OptimalSolverOptions): TargetEvalContext {
  const mutableCells: CellState[][] = options.startGrid.cells.map((row) => [...row]);
  return {
    baseGrid: options.startGrid,
    mutableCells,
    target: options.target,
    baseSquares: options.initialSquares ?? [],
    pointToHit: options.pointToHit ?? null,
    iceDots: options.iceDots,
    goldDots: options.goldDots,
    shape: options.shape,
    shapeCount: options.shapeCount,
    doubleSquare: options.doubleSquare,
    allowTilted: options.allowTilted,
    squareSizes: options.squareSizes,
  };
}

function computeEffectiveSquareTarget(options: OptimalSolverOptions): number {
  const maxPtsPerSq = Math.max(1, ...Object.values(options.squareSizes?.points ?? {}));
  const hasGold = Boolean(options.goldDots && options.goldDots.length > 0);
  const multiplier = hasGold ? maxPtsPerSq * 2 : maxPtsPerSq;
  return multiplier > 1 ? Math.ceil(options.target / multiplier) : options.target;
}

export function findOptimalSolutions(options: OptimalSolverOptions): {
  optimum: number;
  solutions: readonly (readonly Point[])[];
} {
  const { startGrid, freeCells, pointToHit = null } = options;
  const evalCtx = createTargetEvalContext(options);
  const { cells: sortedCells, hitMandatory } = prepareCandidateCells(
    startGrid,
    freeCells,
    pointToHit,
    options.allowTilted,
  );
  const effectiveSquareTarget = computeEffectiveSquareTarget(options);
  const minRequired = computeMinPointsForSquares(
    effectiveSquareTarget,
    startGrid.nbRow,
    startGrid.nbCol,
  );
  const startK = Math.max(1, minRequired - countUsableCells(startGrid));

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
