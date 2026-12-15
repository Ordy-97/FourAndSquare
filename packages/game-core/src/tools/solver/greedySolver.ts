import type { SquareSizesConfig } from '../../config/index.js';
import { isSquareCounted } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares, isSquareMatchingShape } from '../../squares/index.js';
import { thawIceList } from './solverUtils.js';

export interface GreedySolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly targetSquares: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly iceDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

interface GreedyStep {
  readonly bestIdx: number;
  readonly bestNewSquares: readonly Square[];
}

interface StepContext {
  readonly squares: readonly Square[];
  readonly pointToHit: Point | null;
  readonly remainingIce: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

function scoreNewly(newly: readonly Square[], ctx: StepContext): number {
  const counted = newly.filter(isSquareCounted);
  if (ctx.shape) {
    const matchCount = counted.filter((s) =>
      isSquareMatchingShape(s, ctx.shape as 'tilted' | 'size3'),
    ).length;
    return matchCount * 10 + counted.length;
  }
  if (ctx.doubleSquare && counted.length >= 2) {
    return counted.length * 10;
  }
  return counted.length;
}

function findBestGreedyStep(grid: Grid, remaining: readonly Point[], ctx: StepContext): GreedyStep {
  let bestIdx = -1;
  let bestScore = -1;
  let bestNewSquares: readonly Square[] = [];

  for (let i = 0; i < remaining.length; i += 1) {
    const pt = remaining[i];
    if (!pt) continue;
    if (ctx.remainingIce.some((d) => d.row === pt.row && d.col === pt.col)) continue;
    const testGrid = setCell(grid, pt, 'player1');
    const newly = detectNewSquares(testGrid, pt, 'player1', {
      existingSquares: ctx.squares,
      pointToHit: ctx.pointToHit ?? undefined,
      allowTilted: ctx.allowTilted,
      squareSizes: ctx.squareSizes,
    });
    const score = scoreNewly(newly, ctx);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
      bestNewSquares = newly;
    }
  }

  if (bestScore <= 0 && ctx.pointToHit) {
    const hitIdx = remaining.findIndex(
      (p) => p.row === ctx.pointToHit?.row && p.col === ctx.pointToHit.col,
    );
    if (hitIdx >= 0) return { bestIdx: hitIdx, bestNewSquares: [] };
  }

  return { bestIdx, bestNewSquares };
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
  const counted = step.bestNewSquares.filter(isSquareCounted);
  if (counted.length > 0 && state.remainingIce.length > 0) {
    state.remainingIce = thawIceList(counted, state.remainingIce);
  }
  return true;
}

function isGreedyTargetAchieved(
  state: GreedyState,
  options: GreedySolverOptions,
  hadDouble: boolean,
): boolean {
  if (options.doubleSquare && !hadDouble) return false;
  const counted = state.squares.filter(isSquareCounted);
  if (options.shape) {
    const matching = counted.filter((s) =>
      isSquareMatchingShape(s, options.shape as 'tilted' | 'size3'),
    );
    const req = options.shapeCount ?? 1;
    return matching.length >= req && counted.length >= options.targetSquares;
  }
  return counted.length >= options.targetSquares;
}

export function solveGreedy(options: GreedySolverOptions): number {
  const { startGrid, freeCells, initialSquares = [], pointToHit = null, iceDots } = options;
  const state: GreedyState = {
    grid: startGrid,
    remaining: [...freeCells],
    squares: [...initialSquares],
    remainingIce: iceDots ? [...iceDots] : [],
  };
  let moves = 0;
  let hadDouble = false;

  while (
    !isGreedyTargetAchieved(state, options, hadDouble) &&
    state.remaining.length > 0 &&
    moves < freeCells.length
  ) {
    const step = findBestGreedyStep(state.grid, state.remaining, {
      squares: state.squares,
      pointToHit,
      remainingIce: state.remainingIce,
      shape: options.shape,
      doubleSquare: options.doubleSquare,
      allowTilted: options.allowTilted,
      squareSizes: options.squareSizes,
    });
    if (step.bestNewSquares.filter(isSquareCounted).length >= 2) hadDouble = true;
    if (!advanceGreedyState(state, step)) break;
    moves += 1;
  }

  return isGreedyTargetAchieved(state, options, hadDouble) ? moves : Number.POSITIVE_INFINITY;
}
