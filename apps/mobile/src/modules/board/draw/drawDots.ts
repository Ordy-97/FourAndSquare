import type { Grid, Point } from '@fourandsquare/game-core';
import { createPoint, getCell } from '@fourandsquare/game-core';
import { getEmptyDotRadius, getPlayerDotRadius, getRingLineWidth } from '../config/index.js';
import type { BoardLayout, PixelPoint } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawDotsOptions {
  readonly palette: BoardPalette;
  readonly pressedPoint?: Point | null;
}

interface DotRenderContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly playerRadius: number;
  readonly emptyRadius: number;
  readonly ringWidth: number;
  readonly palette: BoardPalette;
}

function drawPlayer1(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius, palette } = renderCtx;
  ctx.fillStyle = palette.player1;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer2(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius, ringWidth, palette } = renderCtx;
  ctx.strokeStyle = palette.player2;
  ctx.lineWidth = ringWidth;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, Math.max(1, playerRadius - ringWidth / 2), 0, Math.PI * 2);
  ctx.stroke();
}

function drawEmpty(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, emptyRadius, palette } = renderCtx;
  ctx.fillStyle = palette.dotEmpty;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, emptyRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawInactive(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius, palette } = renderCtx;
  ctx.strokeStyle = palette.dotInactive;
  ctx.lineWidth = Math.max(2, playerRadius * 0.2);
  const d = playerRadius * 0.6;
  ctx.beginPath();
  ctx.moveTo(pix.x - d, pix.y - d);
  ctx.lineTo(pix.x + d, pix.y + d);
  ctx.moveTo(pix.x + d, pix.y - d);
  ctx.lineTo(pix.x - d, pix.y + d);
  ctx.stroke();
}

function drawCell(renderCtx: DotRenderContext, pix: PixelPoint, cell: string): void {
  if (cell === 'player1') {
    drawPlayer1(renderCtx, pix);
  } else if (cell === 'player2') {
    drawPlayer2(renderCtx, pix);
  } else if (cell === 'empty') {
    drawEmpty(renderCtx, pix);
  } else {
    drawInactive(renderCtx, pix);
  }
}

function drawPressed(
  ctx: CanvasRenderingContext2D,
  pix: PixelPoint,
  r: number,
  color: string,
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, r * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDots(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  layout: BoardLayout,
  options: DrawDotsOptions,
): void {
  ctx.save();
  const playerRadius = getPlayerDotRadius(layout.cellSize);
  const emptyRadius = getEmptyDotRadius(layout.cellSize);
  const ringWidth = getRingLineWidth(layout.cellSize);
  const renderCtx: DotRenderContext = {
    ctx,
    playerRadius,
    emptyRadius,
    ringWidth,
    palette: options.palette,
  };

  if (options.pressedPoint) {
    const pPix = pointToPixel(options.pressedPoint, layout);
    drawPressed(ctx, pPix, playerRadius, options.palette.dotPressed);
  }

  for (let row = 0; row < layout.nbRow; row += 1) {
    for (let col = 0; col < layout.nbCol; col += 1) {
      const pt = createPoint(row, col);
      const cell = getCell(grid, pt);
      const pix = pointToPixel(pt, layout);
      drawCell(renderCtx, pix, cell);
    }
  }

  ctx.restore();
}
