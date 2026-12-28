import type { SquareSizesConfig } from '../../config/index.js';
import type { CellState, Grid, Point } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { computeMinPointsForSquares } from '../validator/minPoints.js';
import { searchIncidenceAtDepth } from './incidenceSearch.js';
import type { TargetEvalContext } from './targetEvaluator.js';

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
  readonly doubleSquareCount?: number;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
  readonly maxMoves?: number;
  readonly maxSolutions?: number;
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
    doubleSquareCount: options.doubleSquareCount,
    allowTilted: options.allowTilted,
    squareSizes: options.squareSizes,
  };
}

function computeEffectiveSquareTarget(options: OptimalSolverOptions): number {
  if (options.doubleSquare) return 2 * (options.doubleSquareCount ?? 1);
  if (options.squareSizes?.points || options.goldDots?.length) return 1;
  return options.target;
}

export function findOptimalSolutions(options: OptimalSolverOptions): {
  optimum: number;
  solutions: readonly (readonly Point[])[];
} {
  const { startGrid, freeCells, pointToHit = null } = options;
  const evalCtx = createTargetEvalContext(options);
  const hitMandatory = Boolean(
    pointToHit && startGrid.cells[pointToHit.row]?.[pointToHit.col] !== 'player1',
  );
  const maxK = Math.min(freeCells.length, options.maxMoves ?? freeCells.length);
  const maxSolutions = options.maxSolutions ?? 10;
  const minReq = computeMinPointsForSquares(
    computeEffectiveSquareTarget(options),
    startGrid.nbRow,
    startGrid.nbCol,
  );
  const startK = Math.max(1, minReq - countUsableCells(startGrid));

  for (let k = startK; k <= maxK; k += 1) {
    const solutions = searchIncidenceAtDepth({
      opts: options,
      evalCtx,
      cells: freeCells,
      k,
      hitMandatory,
      maxSolutions,
    });
    if (solutions.length > 0) return { optimum: k, solutions };
  }
  return { optimum: Number.POSITIVE_INFINITY, solutions: [] };
}
