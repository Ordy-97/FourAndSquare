import type { SquareSizesConfig } from '../../config/index.js';
import { getSquareBasePoints, isSquareCounted } from '../../config/index.js';
import type { CellState, Grid, Point } from '../../grid/index.js';
import { squareContainsGoldDot } from '../../modifiers/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares, isSquareMatchingShape } from '../../squares/index.js';
import { findValidPlayOrder } from './playOrderSearch.js';
import { thawIceList } from './solverUtils.js';

export { findValidPlayOrder } from './playOrderSearch.js';

export interface TargetEvalContext {
  readonly baseGrid: Grid;
  readonly mutableCells: CellState[][];
  readonly target: number;
  readonly baseSquares: readonly Square[];
  readonly pointToHit: Point | null;
  readonly iceDots?: readonly Point[];
  readonly goldDots?: readonly Point[];
  readonly shape?: 'tilted' | 'size3';
  readonly shapeCount?: number;
  readonly doubleSquare?: boolean;
  readonly doubleSquareCount?: number;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

function scoreNewlyFormed(
  squares: readonly Square[],
  goldDots?: readonly Point[],
  squareSizes?: SquareSizesConfig,
): number {
  let pts = 0;
  for (const sq of squares) {
    if (!isSquareCounted(sq)) continue;
    const base = getSquareBasePoints(sq.size, squareSizes);
    const hasGold = Boolean(goldDots?.length && squareContainsGoldDot(sq, goldDots));
    pts += hasGold ? base * 2 : base;
  }
  return pts;
}

export function checkTargetAchieved(
  ctx: TargetEvalContext,
  squares: readonly Square[],
  doubleCount: number,
  score: number,
): boolean {
  if (ctx.doubleSquare) return doubleCount >= (ctx.doubleSquareCount ?? 1);
  if (ctx.shape) {
    const matching = squares.filter(
      (s) => isSquareCounted(s) && isSquareMatchingShape(s, ctx.shape as 'tilted' | 'size3'),
    );
    const req = ctx.shapeCount ?? 1;
    const reqPts = ctx.target > 0 ? ctx.target : req;
    return matching.length >= req && score >= reqPts;
  }
  return score >= ctx.target;
}

interface EvalStepState {
  remainingIce: readonly Point[];
  squares: Square[];
  score: number;
  doubleCount: number;
}

function isPointFrozen(pt: Point, ice: readonly Point[]): boolean {
  return ice.some((d) => d.row === pt.row && d.col === pt.col);
}

function applyEvalStep(
  ctx: TargetEvalContext,
  gridView: Grid,
  pt: Point,
  state: EvalStepState,
): boolean {
  if (isPointFrozen(pt, state.remainingIce)) return false;
  const r = ctx.mutableCells[pt.row];
  if (r) r[pt.col] = 'player1';
  const newly = detectNewSquares(gridView, pt, 'player1', {
    existingSquares: state.squares,
    pointToHit: ctx.pointToHit ?? undefined,
    allowTilted: ctx.allowTilted,
    squareSizes: ctx.squareSizes,
  });
  const counted = newly.filter(isSquareCounted);
  if (counted.length >= 2) state.doubleCount += 1;
  state.squares.push(...newly);
  state.score += scoreNewlyFormed(counted, ctx.goldDots, ctx.squareSizes);
  if (counted.length > 0 && state.remainingIce.length > 0) {
    state.remainingIce = thawIceList(counted, state.remainingIce);
  }
  return true;
}

function restoreCombination(ctx: TargetEvalContext, comb: readonly Point[]): void {
  for (const pt of comb) {
    const r = ctx.mutableCells[pt.row];
    if (r) r[pt.col] = ctx.baseGrid.cells[pt.row]?.[pt.col] ?? 'empty';
  }
}

export function evaluatesToTarget(ctx: TargetEvalContext, combination: readonly Point[]): boolean {
  const state: EvalStepState = {
    remainingIce: ctx.iceDots ? [...ctx.iceDots] : [],
    squares: [...ctx.baseSquares],
    score: scoreNewlyFormed(ctx.baseSquares, ctx.goldDots, ctx.squareSizes),
    doubleCount: 0,
  };
  const gridView: Grid = {
    nbRow: ctx.baseGrid.nbRow,
    nbCol: ctx.baseGrid.nbCol,
    cells: ctx.mutableCells,
  };
  try {
    for (const pt of combination) {
      if (!applyEvalStep(ctx, gridView, pt, state)) return false;
    }
    return checkTargetAchieved(ctx, state.squares, state.doubleCount, state.score);
  } finally {
    restoreCombination(ctx, combination);
  }
}

export function tryEvaluateOrder(ctx: TargetEvalContext, comb: readonly Point[]): boolean {
  return findValidPlayOrder(ctx, comb) !== null;
}
