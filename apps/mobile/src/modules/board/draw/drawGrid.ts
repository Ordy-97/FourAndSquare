import type { BoardLayout } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  palette: BoardPalette,
): void {
  ctx.save();
  if (palette.boardBackdrop) {
    ctx.fillStyle = palette.boardBackdrop;
    ctx.beginPath();
    ctx.roundRect(
      layout.originX - 10,
      layout.originY - 10,
      layout.gridWidth + 20,
      layout.gridHeight + 20,
      14,
    );
    ctx.fill();
  }
  ctx.strokeStyle = palette.gridLine;
  ctx.lineWidth = 1;

  for (let r = 0; r < layout.nbRow; r += 1) {
    const y = layout.originY + r * layout.cellSize;
    ctx.beginPath();
    ctx.moveTo(layout.originX, y);
    ctx.lineTo(layout.originX + layout.gridWidth, y);
    ctx.stroke();
  }

  for (let c = 0; c < layout.nbCol; c += 1) {
    const x = layout.originX + c * layout.cellSize;
    ctx.beginPath();
    ctx.moveTo(x, layout.originY);
    ctx.lineTo(x, layout.originY + layout.gridHeight);
    ctx.stroke();
  }

  ctx.restore();
}
