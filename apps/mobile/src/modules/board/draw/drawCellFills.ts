import type { CellOwner, CellOwnershipGrid } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

interface CellFillContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly palette: BoardPalette;
  readonly x0: number;
  readonly y0: number;
  readonly size: number;
}

function drawContestedCell(context: CellFillContext): void {
  const { ctx, palette, x0, y0, size } = context;
  const x1 = x0 + size;
  const y1 = y0 + size;

  // Player 1: top-right triangle
  ctx.fillStyle = palette.cellFill1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y1);
  ctx.closePath();
  ctx.fill();

  // Player 2: bottom-left triangle
  ctx.fillStyle = palette.cellFill2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0, y1);
  ctx.lineTo(x1, y1);
  ctx.closePath();
  ctx.fill();
}

function fillCell(context: CellFillContext, owner: CellOwner): void {
  if (owner === 'player1') {
    context.ctx.fillStyle = context.palette.cellFill1;
    context.ctx.fillRect(context.x0, context.y0, context.size, context.size);
  } else if (owner === 'player2') {
    context.ctx.fillStyle = context.palette.cellFill2;
    context.ctx.fillRect(context.x0, context.y0, context.size, context.size);
  } else if (owner === 'both') {
    drawContestedCell(context);
  }
}

export function drawCellFills(
  ctx: CanvasRenderingContext2D,
  ownership: CellOwnershipGrid,
  layout: BoardLayout,
  palette: BoardPalette,
): void {
  ctx.save();
  for (let r = 0; r < ownership.length; r += 1) {
    const row = ownership[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c += 1) {
      const owner = row[c];
      if (!owner || owner === 'none') continue;
      const x0 = layout.originX + c * layout.cellSize;
      const y0 = layout.originY + r * layout.cellSize;
      fillCell({ ctx, palette, x0, y0, size: layout.cellSize }, owner);
    }
  }
  ctx.restore();
}
