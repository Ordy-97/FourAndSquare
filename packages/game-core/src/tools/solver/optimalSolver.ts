import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';
import { findClosestIceDot } from '../../modifiers/index.js';
import { computeMinPointsForSquares } from '../validator/minPoints.js';

export interface OptimalSolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly target: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly iceDots?: readonly Point[];
}

function countPlayer1Cells(grid: Grid): number {
  let count = 0;
  for (const row of grid.cells) {
    for (const cell of row) {
      if (cell === 'player1') count += 1;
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
}

function thawIceList(squares: readonly Square[], ice: readonly Point[]): Point[] {
  let currentIce = [...ice];
  for (const sq of squares) {
    if (currentIce.length === 0) break;
    const closest = findClosestIceDot(sq, currentIce);
    if (!closest) break;
    currentIce = currentIce.filter((d) => !(d.row === closest.row && d.col === closest.col));
  }
  return currentIce;
}

function evaluatesToTarget(ctx: TargetEvalContext, combination: readonly Point[]): boolean {
  let grid = ctx.baseGrid;
  let remainingIce = ctx.iceDots ? [...ctx.iceDots] : [];
  const squares: Square[] = [...ctx.baseSquares];

  for (const pt of combination) {
    if (remainingIce.some((d) => d.row === pt.row && d.col === pt.col)) {
      return false;
    }
    grid = setCell(grid, pt, 'player1');
    const newly = detectNewSquares(grid, pt, 'player1', {
      existingSquares: squares,
      pointToHit: ctx.pointToHit ?? undefined,
    });
    squares.push(...newly);
    if (newly.length > 0 && remainingIce.length > 0) {
      remainingIce = thawIceList(newly, remainingIce);
    }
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
  if (state.results.length >= 10) return;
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
      if (state.results.length >= 10) return;
    }
  }
}

function sortCellsByProximity(cells: readonly Point[], target: Point | null): readonly Point[] {
  if (!target) return cells;
  return [...cells].sort((a, b) => {
    const da = Math.abs(a.row - target.row) + Math.abs(a.col - target.col);
    const db = Math.abs(b.row - target.row) + Math.abs(b.col - target.col);
    return da - db;
  });
}

function isHitMandatory(startGrid: Grid, pointToHit: Point | null): boolean {
  if (!pointToHit) return false;
  return startGrid.cells[pointToHit.row]?.[pointToHit.col] !== 'player1';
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
  };
  const hitMandatory = isHitMandatory(startGrid, pointToHit);
  const candidateCells = hitMandatory
    ? freeCells.filter((p) => p.row !== pointToHit?.row || p.col !== pointToHit?.col)
    : freeCells;
  const sortedCells = sortCellsByProximity(candidateCells, pointToHit);

  const currentP1 = countPlayer1Cells(startGrid);
  const minPoints = computeMinPointsForSquares(target, startGrid.nbRow, startGrid.nbCol);
  const startK = Math.max(1, minPoints - currentP1);

  for (let k = startK; k <= freeCells.length; k += 1) {
    const solutions: (readonly Point[])[] = [];
    const state: CombinationSearchState = {
      elements: sortedCells,
      k,
      check: (comb) => evaluatesToTarget(evalCtx, comb),
      results: solutions,
    };
    const initialComb = hitMandatory && pointToHit ? [pointToHit] : [];
    searchCombinations(state, 0, initialComb);
    if (solutions.length > 0) {
      return { optimum: k, solutions };
    }
  }
  return { optimum: Number.POSITIVE_INFINITY, solutions: [] };
}
