import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';
import { findClosestIceDot } from '../../modifiers/index.js';

export interface GreedySolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly targetSquares: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly iceDots?: readonly Point[];
}

interface GreedyStep {
  readonly bestIdx: number;
  readonly bestNewSquares: readonly Square[];
}

interface StepContext {
  readonly squares: readonly Square[];
  readonly pointToHit: Point | null;
  readonly remainingIce: readonly Point[];
}

function findBestGreedyStep(grid: Grid, remaining: readonly Point[], ctx: StepContext): GreedyStep {
  let bestIdx = -1;
  let bestCount = -1;
  let bestNewSquares: readonly Square[] = [];

  for (let i = 0; i < remaining.length; i += 1) {
    const pt = remaining[i];
    if (!pt) continue;
    if (ctx.remainingIce.some((d) => d.row === pt.row && d.col === pt.col)) continue;
    const testGrid = setCell(grid, pt, 'player1');
    const newly = detectNewSquares(testGrid, pt, 'player1', {
      existingSquares: ctx.squares,
      pointToHit: ctx.pointToHit ?? undefined,
    });
    if (newly.length > bestCount) {
      bestCount = newly.length;
      bestIdx = i;
      bestNewSquares = newly;
    }
  }

  if (bestCount === 0 && ctx.pointToHit) {
    const hitIdx = remaining.findIndex(
      (p) => p.row === ctx.pointToHit?.row && p.col === ctx.pointToHit.col,
    );
    if (hitIdx >= 0) {
      return { bestIdx: hitIdx, bestNewSquares: [] };
    }
  }

  return { bestIdx, bestNewSquares };
}

function thawIceAfterSquares(squares: readonly Square[], ice: readonly Point[]): Point[] {
  let currentIce = [...ice];
  for (const sq of squares) {
    if (currentIce.length === 0) break;
    const closest = findClosestIceDot(sq, currentIce);
    if (!closest) break;
    currentIce = currentIce.filter((d) => !(d.row === closest.row && d.col === closest.col));
  }
  return currentIce;
}

interface GreedyState {
  grid: Grid;
  readonly remaining: Point[];
  readonly squares: Square[];
  remainingIce: Point[];
}

function advanceGreedyState(state: GreedyState, step: GreedyStep): boolean {
  if (step.bestIdx < 0) return false;
  const chosen = state.remaining.splice(step.bestIdx, 1)[0];
  if (!chosen) return false;
  state.grid = setCell(state.grid, chosen, 'player1');
  state.squares.push(...step.bestNewSquares);
  if (step.bestNewSquares.length > 0 && state.remainingIce.length > 0) {
    state.remainingIce = thawIceAfterSquares(step.bestNewSquares, state.remainingIce);
  }
  return true;
}

export function solveGreedy(options: GreedySolverOptions): number {
  const {
    startGrid,
    freeCells,
    targetSquares,
    initialSquares = [],
    pointToHit = null,
    iceDots,
  } = options;
  const state: GreedyState = {
    grid: startGrid,
    remaining: [...freeCells],
    squares: [...initialSquares],
    remainingIce: iceDots ? [...iceDots] : [],
  };
  let moves = 0;

  while (state.squares.length < targetSquares && state.remaining.length > 0) {
    const step = findBestGreedyStep(state.grid, state.remaining, {
      squares: state.squares,
      pointToHit,
      remainingIce: state.remainingIce,
    });
    if (!advanceGreedyState(state, step)) break;
    moves += 1;
  }

  return state.squares.length >= targetSquares ? moves : Number.POSITIVE_INFINITY;
}
