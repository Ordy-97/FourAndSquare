import type { SquareSizesConfig } from '../../config/index.js';
import { getSquareBasePoints, isSquareCounted } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import { squareContainsGoldDot } from '../../modifiers/index.js';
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
  readonly goldDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly doubleSquareCount?: number;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

interface GreedyStep {
  readonly bestIdx: number;
  readonly bestNewSquares: readonly Square[];
  readonly bestPoints: number;
}

interface StepContext {
  readonly squares: readonly Square[];
  readonly pointToHit: Point | null;
  readonly remainingIce: readonly Point[];
  readonly goldDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly doubleSquare?: boolean;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

function pointsForSquares(
  newly: readonly Square[],
  ctx: Pick<GreedySolverOptions, 'goldDots' | 'squareSizes'>,
): number {
  let pts = 0;
  for (const sq of newly) {
    if (!isSquareCounted(sq)) continue;
    const base = getSquareBasePoints(sq.size, ctx.squareSizes);
    pts += ctx.goldDots?.length && squareContainsGoldDot(sq, ctx.goldDots) ? base * 2 : base;
  }
  return pts;
}

function scoreNewly(newly: readonly Square[], ctx: StepContext): number {
  const counted = newly.filter(isSquareCounted);
  const pts = pointsForSquares(counted, ctx);
  if (ctx.shape) {
    const match = counted.filter((s) =>
      isSquareMatchingShape(s, ctx.shape as 'tilted' | 'size3'),
    ).length;
    return match * 10 + pts;
  }
  return ctx.doubleSquare && counted.length >= 2 ? counted.length * 10 + pts : pts;
}

function findBestGreedyStep(grid: Grid, remaining: readonly Point[], ctx: StepContext): GreedyStep {
  let best: GreedyStep = { bestIdx: -1, bestNewSquares: [], bestPoints: 0 };
  let bestScore = -1;
  for (let i = 0; i < remaining.length; i += 1) {
    const pt = remaining[i];
    if (!pt || ctx.remainingIce.some((d) => d.row === pt.row && d.col === pt.col)) continue;
    const newly = detectNewSquares(setCell(grid, pt, 'player1'), pt, 'player1', {
      existingSquares: ctx.squares,
      pointToHit: ctx.pointToHit ?? undefined,
      allowTilted: ctx.allowTilted,
      squareSizes: ctx.squareSizes,
    });
    const score = scoreNewly(newly, ctx);
    if (score > bestScore) {
      bestScore = score;
      best = { bestIdx: i, bestNewSquares: newly, bestPoints: pointsForSquares(newly, ctx) };
    }
  }
  if (bestScore <= 0 && ctx.pointToHit) {
    const hitIdx = remaining.findIndex(
      (p) => p.row === ctx.pointToHit?.row && p.col === ctx.pointToHit.col,
    );
    if (hitIdx >= 0) return { bestIdx: hitIdx, bestNewSquares: [], bestPoints: 0 };
  }
  return best;
}

interface GreedyState {
  grid: Grid;
  readonly remaining: Point[];
  readonly squares: Square[];
  remainingIce: Point[];
  score: number;
  doubleCount: number;
}

function isGreedyTargetAchieved(state: GreedyState, opts: GreedySolverOptions): boolean {
  if (opts.doubleSquare) return state.doubleCount >= (opts.doubleSquareCount ?? 1);
  if (opts.shape) {
    const matching = state.squares.filter(
      (s) => isSquareCounted(s) && isSquareMatchingShape(s, opts.shape as 'tilted' | 'size3'),
    );
    const reqPts = opts.targetSquares > 0 ? opts.targetSquares : (opts.shapeCount ?? 1);
    return matching.length >= (opts.shapeCount ?? 1) && state.score >= reqPts;
  }
  return state.score >= opts.targetSquares;
}

function applyGreedyStep(state: GreedyState, step: GreedyStep): boolean {
  const chosen = step.bestIdx >= 0 ? state.remaining.splice(step.bestIdx, 1)[0] : undefined;
  if (!chosen) return false;
  state.grid = setCell(state.grid, chosen, 'player1');
  state.squares.push(...step.bestNewSquares);
  state.score += step.bestPoints;
  const counted = step.bestNewSquares.filter(isSquareCounted);
  if (counted.length >= 2) state.doubleCount += 1;
  if (counted.length > 0 && state.remainingIce.length > 0) {
    state.remainingIce = thawIceList(counted, state.remainingIce);
  }
  return true;
}

export function solveGreedy(options: GreedySolverOptions): number {
  const state: GreedyState = {
    grid: options.startGrid,
    remaining: [...options.freeCells],
    squares: [...(options.initialSquares ?? [])],
    remainingIce: options.iceDots ? [...options.iceDots] : [],
    score: pointsForSquares(options.initialSquares ?? [], options),
    doubleCount: 0,
  };
  let moves = 0;
  while (!isGreedyTargetAchieved(state, options) && moves < options.freeCells.length) {
    const step = findBestGreedyStep(state.grid, state.remaining, {
      ...options,
      pointToHit: options.pointToHit ?? null,
      squares: state.squares,
      remainingIce: state.remainingIce,
    });
    if (!applyGreedyStep(state, step)) break;
    moves += 1;
  }
  return isGreedyTargetAchieved(state, options) ? moves : Number.POSITIVE_INFINITY;
}
