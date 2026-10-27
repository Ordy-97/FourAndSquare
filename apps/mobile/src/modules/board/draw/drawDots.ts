import type { Grid, Point } from '@fourandsquare/game-core';
import { createPoint, getCell } from '@fourandsquare/game-core';
import type { PointAnimation, PointShakeAnimation } from '../animations/index.js';
import { getEmptyDotRadius, getPlayerDotRadius } from '../config/index.js';
import type { BoardLayout, PixelPoint } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { resolvePointOffset, resolvePointScale } from './dotAnimations.js';
import { drawInactive, drawPointToHitEmpty, drawPointToHitRing } from './dotSpecialDraw.js';
import type { BoardPalette, DotRenderContext } from './types.js';

export interface DrawDotsOptions {
  readonly palette: BoardPalette;
  readonly pressedPoint?: Point | null;
  readonly pointToHit?: Point | null;
  readonly animations?: readonly (PointAnimation | PointShakeAnimation)[];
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

function drawEmpty(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, emptyRadius, palette } = renderCtx;
  ctx.fillStyle = palette.dotEmpty;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, emptyRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawCell(
  renderCtx: DotRenderContext,
  target: {
    readonly pix: PixelPoint;
    readonly cell: string;
    readonly scale: number;
    readonly isTargetHit: boolean;
  },
): void {
  const { pix, cell, scale, isTargetHit } = target;
  const radius = renderCtx.playerRadius * scale;
  if (cell === 'player1') {
    drawPlayerDot(renderCtx.ctx, pix, radius, renderCtx.palette.player1);
    if (isTargetHit) drawPointToHitRing(renderCtx, pix);
  } else if (cell === 'player2') {
    drawPlayerDot(renderCtx.ctx, pix, radius, renderCtx.palette.player2);
    if (isTargetHit) drawPointToHitRing(renderCtx, pix);
  } else if (cell === 'empty') {
    if (isTargetHit) {
      drawPointToHitEmpty(renderCtx, pix);
    } else {
      drawEmpty(renderCtx, pix);
    }
  } else {
    drawInactive(renderCtx, pix);
  }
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
  const renderCtx: DotRenderContext = {
    ctx,
    playerRadius,
    emptyRadius,
    palette: options.palette,
  };

  if (options.pressedPoint) {
    const pPix = pointToPixel(options.pressedPoint, layout);
    drawCandidateHalo(ctx, pPix, playerRadius, options.palette.dotPressed);
  }

  for (let row = 0; row < layout.nbRow; row += 1) {
    for (let col = 0; col < layout.nbCol; col += 1) {
      const pt = createPoint(row, col);
      const cell = getCell(grid, pt);
      const basePix = pointToPixel(pt, layout);
      const offset = resolvePointOffset(pt, options.animations);
      const pix = { x: basePix.x + offset.x, y: basePix.y + offset.y };
      const scale = resolvePointScale(pt, options.animations);
      const isTargetHit = Boolean(
        options.pointToHit &&
        pt.row === options.pointToHit.row &&
        pt.col === options.pointToHit.col,
      );
      drawCell(renderCtx, { pix, cell, scale, isTargetHit });
    }
  }

  ctx.restore();
}
