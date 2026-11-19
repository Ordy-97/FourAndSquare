import type { Grid } from '@fourandsquare/game-core';
import { getEmptyDotRadius, getPlayerDotRadius } from '../config/index.js';
import type { BoardLayout, PixelPoint } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { DotRenderContext, DrawDotsOptions } from './types.js';
import { drawFreeDotsLayer, drawPlayerDotsLayer } from './drawDotsLayers.js';

export type { DrawDotsOptions } from './types.js';

function drawCandidateHalo(
  ctx: CanvasRenderingContext2D,
  pix: PixelPoint,
  r: number,
  color: string,
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, r * 1.6, 0, Math.PI * 2);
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
  const dotStep = layout.dotCellSize ?? layout.cellSize;
  const playerRadius = getPlayerDotRadius(dotStep);
  const emptyRadius = getEmptyDotRadius(dotStep);
  const renderCtx: DotRenderContext = { ctx, playerRadius, emptyRadius, palette: options.palette };

  if (options.pressedPoint) {
    const pPix = pointToPixel(options.pressedPoint, layout);
    drawCandidateHalo(ctx, pPix, playerRadius, options.palette.dotPressed);
  }

  drawFreeDotsLayer(renderCtx, grid, layout, options);
  drawPlayerDotsLayer(renderCtx, grid, layout, options);

  ctx.restore();
}
