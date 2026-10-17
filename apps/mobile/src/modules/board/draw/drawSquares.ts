import type { Square } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

function renderSingleSquare(
  ctx: CanvasRenderingContext2D,
  sq: Square,
  layout: BoardLayout,
  palette: BoardPalette,
): void {
  const topLeft = pointToPixel(sq.topLeft, layout);
  const sizePx = sq.size * layout.cellSize;
  const isP1 = sq.completedBy === 'player1';

  ctx.fillStyle = isP1 ? palette.squareFill1 : palette.squareFill2;
  ctx.strokeStyle = isP1 ? palette.squareBorder1 : palette.squareBorder2;
  ctx.lineWidth = 2.5;

  ctx.fillRect(topLeft.x, topLeft.y, sizePx, sizePx);
  ctx.setLineDash([]);
  ctx.strokeRect(topLeft.x, topLeft.y, sizePx, sizePx);
}

export function drawSquares(
  ctx: CanvasRenderingContext2D,
  squares: readonly Square[],
  layout: BoardLayout,
  palette: BoardPalette,
): void {
  ctx.save();
  for (const sq of squares) {
    renderSingleSquare(ctx, sq, layout, palette);
  }
  ctx.restore();
}
