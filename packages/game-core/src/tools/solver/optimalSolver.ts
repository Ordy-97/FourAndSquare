import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';

export interface OptimalSolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly target: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
}

interface TargetEvalContext {
  readonly baseGrid: Grid;
  readonly target: number;
  readonly baseSquares: readonly Square[];
  readonly pointToHit: Point | null;
}

function evaluatesToTarget(ctx: TargetEvalContext, combination: readonly Point[]): boolean {
  let grid = ctx.baseGrid;
  const squares: Square[] = [...ctx.baseSquares];

  for (const pt of combination) {
    grid = setCell(grid, pt, 'player1');
    const newly = detectNewSquares(grid, pt, 'player1', {
      existingSquares: squares,
      pointToHit: ctx.pointToHit ?? undefined,
    });
    squares.push(...newly);
    if (squares.length >= ctx.target) return true;
  }
  return false;
}

interface CombinationSearchState {
  readonly elements: readonly Point[];
  readonly k: number;
  readonly check: (comb: readonly Point[]) => boolean;
  readonly results: (readonly Point[])[];
}

function searchCombinations(state: CombinationSearchState, start: number, current: Point[]): void {
  if (current.length === state.k) {
    if (state.check(current)) state.results.push([...current]);
    return;
  }
  for (let i = start; i < state.elements.length; i += 1) {
    const el = state.elements[i];
    if (el) {
      current.push(el);
      searchCombinations(state, i + 1, current);
      current.pop();
    }
  }
}

export function findOptimalSolutions(options: OptimalSolverOptions): {
  optimum: number;
  solutions: readonly (readonly Point[])[];
} {
  const { startGrid, freeCells, target, initialSquares = [], pointToHit = null } = options;
  const evalCtx: TargetEvalContext = {
    baseGrid: startGrid,
    target,
    baseSquares: initialSquares,
    pointToHit,
  };

  for (let k = 1; k <= freeCells.length; k += 1) {
    const solutions: (readonly Point[])[] = [];
    const state: CombinationSearchState = {
      elements: freeCells,
      k,
      check: (comb) => evaluatesToTarget(evalCtx, comb),
      results: solutions,
    };
    searchCombinations(state, 0, []);
    if (solutions.length > 0) {
      return { optimum: k, solutions };
    }
  }
  return { optimum: Number.POSITIVE_INFINITY, solutions: [] };
}
