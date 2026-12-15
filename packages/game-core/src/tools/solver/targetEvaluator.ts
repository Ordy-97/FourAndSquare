import type { SquareSizesConfig } from '../../config/index.js';
import { getSquareBasePoints, isSquareCounted } from '../../config/index.js';
import type { CellState, Grid, Point } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares, isSquareMatchingShape } from '../../squares/index.js';
import { squareContainsGoldDot } from '../../modifiers/index.js';
import { thawIceList } from './solverUtils.js';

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
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

function computeTotalScore(squares: readonly Square[], goldDots?: readonly Point[]): number {
  if (!goldDots || goldDots.length === 0) return squares.length;
  let score = 0;
  for (const sq of squares) {
    score += squareContainsGoldDot(sq, goldDots) ? 2 : 1;
  }
  return score;
}

export function checkTargetAchieved(
  ctx: TargetEvalContext,
  squares: Square[],
  hadDouble: boolean,
  score: number,
): boolean {
  if (ctx.doubleSquare && !hadDouble) return false;
  if (ctx.shape) {
    const matching = squares.filter((s) =>
      isSquareMatchingShape(s, ctx.shape as 'tilted' | 'size3'),
    );
    const req = ctx.shapeCount ?? 1;
    return matching.length >= req && score >= ctx.target;
  }
  return score >= ctx.target;
}

interface EvalStepState {
  remainingIce: readonly Point[];
  squares: Square[];
  score: number;
  hadDouble: boolean;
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
    const hasGold = goldDots && goldDots.length > 0 && squareContainsGoldDot(sq, goldDots);
    pts += hasGold ? base * 2 : base;
  }
  return pts;
}

function applyEvalStep(
  ctx: TargetEvalContext,
  gridView: Grid,
  pt: Point,
  state: EvalStepState,
): boolean {
  if (state.remainingIce.some((d) => d.row === pt.row && d.col === pt.col)) {
    return false;
  }
  const r = ctx.mutableCells[pt.row];
  if (r) r[pt.col] = 'player1';
  const newly = detectNewSquares(gridView, pt, 'player1', {
    existingSquares: state.squares,
    pointToHit: ctx.pointToHit ?? undefined,
    allowTilted: ctx.allowTilted,
    squareSizes: ctx.squareSizes,
  });
  const counted = newly.filter(isSquareCounted);
  if (counted.length >= 2) state.hadDouble = true;
  state.squares.push(...newly);
  state.score += scoreNewlyFormed(newly, ctx.goldDots, ctx.squareSizes);
  if (counted.length > 0 && state.remainingIce.length > 0) {
    state.remainingIce = thawIceList(counted, state.remainingIce);
  }
  return true;
}

function resetCombination(mutableCells: CellState[][], comb: readonly Point[]): void {
  for (const pt of comb) {
    const r = mutableCells[pt.row];
    if (r) r[pt.col] = 'empty';
  }
}

export function evaluatesToTarget(ctx: TargetEvalContext, combination: readonly Point[]): boolean {
  const maxPointsPerSquare = ctx.goldDots && ctx.goldDots.length > 0 ? 2 : 1;
  const state: EvalStepState = {
    remainingIce: ctx.iceDots ? [...ctx.iceDots] : [],
    squares: [...ctx.baseSquares],
    score: computeTotalScore(ctx.baseSquares, ctx.goldDots),
    hadDouble: false,
  };
  const gridView: Grid = {
    nbRow: ctx.baseGrid.nbRow,
    nbCol: ctx.baseGrid.nbCol,
    cells: ctx.mutableCells,
  };

  try {
    for (let idx = 0; idx < combination.length; idx += 1) {
      const pt = combination[idx];
      if (!pt || !applyEvalStep(ctx, gridView, pt, state)) return false;
      const remainingMoves = combination.length - 1 - idx;
      if (state.score + remainingMoves * 2 * maxPointsPerSquare < ctx.target) break;
    }
    return checkTargetAchieved(ctx, state.squares, state.hadDouble, state.score);
  } finally {
    resetCombination(ctx.mutableCells, combination);
  }
}

export function tryEvaluateOrder(ctx: TargetEvalContext, comb: readonly Point[]): boolean {
  if (evaluatesToTarget(ctx, comb)) return true;
  if (comb.length === 2 && comb[0] && comb[1]) {
    return evaluatesToTarget(ctx, [comb[1], comb[0]]);
  }
  return false;
}
