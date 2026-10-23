import type { Grid, Point } from '@fourandsquare/game-core';
import { createPoint, getCell } from '@fourandsquare/game-core';
import {
  computeProgress,
  easeOutCubic,
  isReducedMotionPreferred,
  type PointAnimation,
  type PointShakeAnimation,
} from '../animations/index.js';
import { getEmptyDotRadius, getPlayerDotRadius } from '../config/index.js';
import type { BoardLayout, PixelPoint } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawDotsOptions {
  readonly palette: BoardPalette;
  readonly pressedPoint?: Point | null;
  readonly animations?: readonly (PointAnimation | PointShakeAnimation)[];
}

interface DotRenderContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly playerRadius: number;
  readonly emptyRadius: number;
  readonly palette: BoardPalette;
}

function drawPlayerDot(
  ctx: CanvasRenderingContext2D,
  pix: PixelPoint,
  radius: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, radius, 0, Math.PI * 2);
  ctx.fill();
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

function drawCell(renderCtx: DotRenderContext, pix: PixelPoint, cell: string, scale: number): void {
  const radius = renderCtx.playerRadius * scale;
  if (cell === 'player1') {
    drawPlayerDot(renderCtx.ctx, pix, radius, renderCtx.palette.player1);
  } else if (cell === 'player2') {
    drawPlayerDot(renderCtx.ctx, pix, radius, renderCtx.palette.player2);
  } else if (cell === 'empty') {
    drawEmpty(renderCtx, pix);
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

function resolvePointScale(
  pt: Point,
  animations?: readonly (PointAnimation | PointShakeAnimation)[],
): number {
  if (!animations || animations.length === 0 || isReducedMotionPreferred()) return 1;
  const anim = animations.find(
    (a): a is PointAnimation =>
      a.type === 'point_placed' && a.point.row === pt.row && a.point.col === pt.col,
  );
  if (!anim) return 1;
  return easeOutCubic(computeProgress(anim.startMs, Date.now(), anim.durationMs));
}

function resolvePointOffset(
  pt: Point,
  animations?: readonly (PointAnimation | PointShakeAnimation)[],
): PixelPoint {
  if (!animations || animations.length === 0 || isReducedMotionPreferred()) return { x: 0, y: 0 };
  const shake = animations.find(
    (a): a is PointShakeAnimation =>
      a.type === 'point_shake' && a.point.row === pt.row && a.point.col === pt.col,
  );
  if (!shake) return { x: 0, y: 0 };
  const p = computeProgress(shake.startMs, Date.now(), shake.durationMs);
  return { x: Math.sin(p * Math.PI * 8) * (1 - p) * 3.5, y: 0 };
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
      drawCell(renderCtx, pix, cell, scale);
    }
  }

  ctx.restore();
}
