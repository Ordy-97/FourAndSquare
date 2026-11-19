import type { Grid, Point } from '@fourandsquare/game-core';
import { createPoint, getCell } from '@fourandsquare/game-core';
import type { PointAnimation, PointShakeAnimation } from '../animations/index.js';
import { getEmptyDotRadius, getPlayerDotRadius } from '../config/index.js';
import type { BoardLayout, PixelPoint } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { resolvePointOffset, resolvePointScale } from './dotAnimations.js';
import {
  drawEmpty,
  drawIceDot,
  drawInactive,
  drawPointToHitEmpty,
  drawPointToHitRing,
} from './dotSpecialDraw.js';
import type { BoardPalette, DotRenderContext } from './types.js';

export interface DrawDotsOptions {
  readonly palette: BoardPalette;
  readonly pressedPoint?: Point | null;
  readonly pointToHit?: Point | null;
  readonly goldDots?: readonly Point[];
  readonly iceDots?: readonly Point[];
  readonly pendingThaw?: boolean;
  readonly animations?: readonly (PointAnimation | PointShakeAnimation)[];
}

function isTargetDot(pt: Point, options: DrawDotsOptions): boolean {
  if (
    options.pointToHit &&
    pt.row === options.pointToHit.row &&
    pt.col === options.pointToHit.col
  ) {
    return true;
  }
  return Boolean(options.goldDots?.some((g) => g.row === pt.row && g.col === pt.col));
}

function drawPlayerDot(
  ctx: CanvasRenderingContext2D,
  pix: PixelPoint,
  r: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, r, 0, Math.PI * 2);
  ctx.fill();
}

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

function drawFreeDotsLayer(
  renderCtx: DotRenderContext,
  grid: Grid,
  layout: BoardLayout,
  options: DrawDotsOptions,
): void {
  for (let row = 0; row < layout.nbRow; row += 1) {
    for (let col = 0; col < layout.nbCol; col += 1) {
      const pt = createPoint(row, col);
      const cell = getCell(grid, pt);
      if (cell !== 'empty' && cell !== 'inactive') continue;
      const basePix = pointToPixel(pt, layout);
      const offset = resolvePointOffset(pt, options.animations);
      const pix = { x: basePix.x + offset.x, y: basePix.y + offset.y };
      const isTarget = isTargetDot(pt, options);
      if (cell === 'empty') {
        if (isTarget) drawPointToHitEmpty(renderCtx, pix);
        else drawEmpty(renderCtx, pix);
      } else {
        const isIce = Boolean(
          options.iceDots?.some((ic) => ic.row === pt.row && ic.col === pt.col),
        );
        if (isIce) drawIceDot(renderCtx, pix, Boolean(options.pendingThaw));
        else drawInactive(renderCtx, pix);
      }
    }
  }
}

function drawPlayerDotsLayer(
  renderCtx: DotRenderContext,
  grid: Grid,
  layout: BoardLayout,
  options: DrawDotsOptions,
): void {
  for (let row = 0; row < layout.nbRow; row += 1) {
    for (let col = 0; col < layout.nbCol; col += 1) {
      const pt = createPoint(row, col);
      const cell = getCell(grid, pt);
      if (cell !== 'player1' && cell !== 'player2') continue;
      const basePix = pointToPixel(pt, layout);
      const offset = resolvePointOffset(pt, options.animations);
      const pix = { x: basePix.x + offset.x, y: basePix.y + offset.y };
      const scale = resolvePointScale(pt, options.animations);
      const radius = renderCtx.playerRadius * scale;
      const isTarget = isTargetDot(pt, options);
      if (cell === 'player1') {
        drawPlayerDot(renderCtx.ctx, pix, radius, renderCtx.palette.player1);
      } else {
        drawPlayerDot(renderCtx.ctx, pix, radius, renderCtx.palette.player2);
      }
      if (isTarget) drawPointToHitRing(renderCtx, pix);
    }
  }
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

  // Two-phase drawing: free dots first, then player dots always on top
  drawFreeDotsLayer(renderCtx, grid, layout, options);
  drawPlayerDotsLayer(renderCtx, grid, layout, options);
  ctx.restore();
}
