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

function renderIlluminatedSquare(
  ctx: CanvasRenderingContext2D,
  sq: Square,
  opts: DrawIlluminationOptions,
  isDecisiveDefeat = false,
): void {
  const topLeft = pointToPixel(sq.topLeft, opts.layout);
  const sizePx = sq.size * opts.layout.cellSize;
  const clampedProgress = Math.max(0, Math.min(1, opts.progress));

  const fillColor = opts.isVictory ? opts.palette.squareFill1 : opts.palette.squareFill2;
  const borderColor = opts.isVictory ? opts.palette.squareBorder1 : opts.palette.squareBorder2;
  const fillAlpha = isDecisiveDefeat
    ? 0.25 + 0.22 * clampedProgress
    : opts.isVictory
      ? 0.2 + 0.35 * clampedProgress
      : 0.1 + 0.18 * clampedProgress;

  ctx.save();
  ctx.shadowBlur = 0; // Strictly no blurry halo per ui-design rules
  ctx.globalAlpha = fillAlpha;
  ctx.fillStyle = fillColor;

  // Progressive fill from bottom to top
  const fillHeight = sizePx * clampedProgress;
  const fillY = topLeft.y + (sizePx - fillHeight);
  ctx.fillRect(topLeft.x, fillY, sizePx, fillHeight);

  // Crisp outline border (highlight last formed square on victory & defeat)
  ctx.globalAlpha = opts.isVictory || isDecisiveDefeat ? 0.95 : 0.6;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = isDecisiveDefeat ? 3.2 : opts.isVictory ? 2 : 1.5;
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
