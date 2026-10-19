import type { Square } from '@fourandsquare/game-core';
import {
  computeProgress,
  easeOutQuad,
  isReducedMotionPreferred,
  type SquareAnimation,
} from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

interface SquareRenderParams {
  readonly ctx: CanvasRenderingContext2D;
  readonly sq: Square;
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
  readonly anim?: SquareAnimation;
}

export interface DrawSquaresOptions {
  readonly palette: BoardPalette;
  readonly animations?: readonly SquareAnimation[];
}

function renderSingleSquare(params: SquareRenderParams): void {
  const { ctx, sq, layout, palette, anim } = params;
  const topLeft = pointToPixel(sq.topLeft, layout);
  const sizePx = sq.size * layout.cellSize;
  const isP1 = sq.completedBy === 'player1';
  const fillColor = isP1 ? palette.squareFill1 : palette.squareFill2;
  const borderColor = isP1 ? palette.squareBorder1 : palette.squareBorder2;

  const isReduced = isReducedMotionPreferred();
  const progress = anim ? computeProgress(anim.startMs, Date.now(), anim.durationMs) : 1;
  const alpha = isReduced ? 1 : easeOutQuad(progress);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.5;
  ctx.fillRect(topLeft.x, topLeft.y, sizePx, sizePx);
  ctx.strokeRect(topLeft.x, topLeft.y, sizePx, sizePx);
  ctx.restore();
}

export function drawSquares(
  ctx: CanvasRenderingContext2D,
  squares: readonly Square[],
  layout: BoardLayout,
  options: DrawSquaresOptions,
): void {
  const { palette, animations = [] } = options;
  ctx.save();
  for (const sq of squares) {
    const anim = animations.find((a) => a.square.key === sq.key);
    renderSingleSquare({ ctx, sq, layout, palette, anim });
  }
  ctx.restore();
}
