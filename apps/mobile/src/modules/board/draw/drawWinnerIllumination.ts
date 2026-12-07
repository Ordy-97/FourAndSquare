import type { Square } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawIlluminationOptions {
  readonly squares: readonly Square[];
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
  readonly progress: number;
  readonly isVictory: boolean;
  readonly winner: 'player1' | 'player2';
}

function drawTiltedSquareOutline(
  ctx: CanvasRenderingContext2D,
  sq: Square,
  layout: BoardLayout,
  borderAlpha: number,
): void {
  const pts = sq.corners.map((corner) => pointToPixel(corner, layout));
  const [p0, p1, p2, p3] = pts;
  if (!p0 || !p1 || !p2 || !p3) return;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = borderAlpha;
  ctx.stroke();
}

function resolveFillAlpha(progress: number, isVictory: boolean, isDecisiveDefeat: boolean): number {
  if (isDecisiveDefeat) return 0.25 + 0.22 * progress;
  if (isVictory) return 0.2 + 0.35 * progress;
  return 0.1 + 0.18 * progress;
}

function resolveLineWidth(isVictory: boolean, isDecisiveDefeat: boolean): number {
  if (isDecisiveDefeat) return 3.2;
  return isVictory ? 2 : 1.5;
}

function renderIlluminatedSquare(
  ctx: CanvasRenderingContext2D,
  sq: Square,
  opts: DrawIlluminationOptions,
  isDecisiveDefeat = false,
): void {
  const clampedProgress = Math.max(0, Math.min(1, opts.progress));
  const fillColor = opts.isVictory ? opts.palette.squareFill1 : opts.palette.squareFill2;
  const borderColor = opts.isVictory ? opts.palette.squareBorder1 : opts.palette.squareBorder2;
  const fillAlpha = resolveFillAlpha(clampedProgress, opts.isVictory, isDecisiveDefeat);
  const borderAlpha = opts.isVictory || isDecisiveDefeat ? 0.95 : 0.6;

  ctx.save();
  ctx.shadowBlur = 0; // Strictly no blurry halo per ui-design rules
  ctx.globalAlpha = fillAlpha;
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = resolveLineWidth(opts.isVictory, isDecisiveDefeat);

  if (sq.isTilted) {
    drawTiltedSquareOutline(ctx, sq, opts.layout, borderAlpha);
    ctx.restore();
    return;
  }

  const topLeft = pointToPixel(sq.topLeft, opts.layout);
  const sizePx = sq.size * opts.layout.cellSize;
  const fillHeight = sizePx * clampedProgress;
  const fillY = topLeft.y + (sizePx - fillHeight);
  ctx.fillRect(topLeft.x, fillY, sizePx, fillHeight);
  ctx.globalAlpha = borderAlpha;
  ctx.strokeRect(topLeft.x, topLeft.y, sizePx, sizePx);
  ctx.restore();
}

export function drawWinnerIllumination(
  ctx: CanvasRenderingContext2D,
  options: DrawIlluminationOptions,
): void {
  const { squares, progress, winner } = options;
  if (squares.length === 0 || progress <= 0) return;

  const winnerSquares = squares.filter((s) => s.completedBy === winner);
  if (winnerSquares.length === 0) return;

  ctx.save();
  winnerSquares.forEach((sq, idx) => {
    const isLastSquare = idx === winnerSquares.length - 1;
    renderIlluminatedSquare(ctx, sq, options, isLastSquare);
  });
  ctx.restore();
}
