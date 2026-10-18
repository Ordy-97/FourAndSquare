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

interface HaloParams {
  readonly ctx: CanvasRenderingContext2D;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly progress: number;
  readonly color: string;
}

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

function drawSequentialHalo(params: HaloParams): void {
  const { ctx, x, y, size, progress, color } = params;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();

  const p = Math.min(1, Math.max(0, progress));
  if (p > 0) (ctx.moveTo(x, y), ctx.lineTo(x + size * Math.min(1, p * 4), y));
  if (p > 0.25) ctx.lineTo(x + size, y + size * Math.min(1, (p - 0.25) * 4));
  if (p > 0.5) ctx.lineTo(x + size - size * Math.min(1, (p - 0.5) * 4), y + size);
  if (p > 0.75) ctx.lineTo(x, y + size - size * Math.min(1, (p - 0.75) * 4));
  ctx.stroke();
  ctx.restore();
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

  ctx.save();
  if (anim && !isReduced) {
    ctx.globalAlpha = easeOutQuad(progress);
    drawSequentialHalo({
      ctx,
      x: topLeft.x,
      y: topLeft.y,
      size: sizePx,
      progress,
      color: borderColor,
    });
  }

  ctx.fillStyle = fillColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.5;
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
