import type { Grid, Point } from '@fourandsquare/game-core';
import { createPoint, getCell } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { resolvePointOffset, resolvePointScale } from './dotAnimations.js';
import {
  drawEmpty,
  drawIceDot,
  drawInactive,
  drawPointToHitEmpty,
  drawPointToHitRing,
  drawSubmergedDot,
  drawSubmergedPlayerDot,
  drawTideWarningHalo,
} from './dotSpecialDraw.js';
import type { DotRenderContext, DrawDotsOptions } from './types.js';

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

function drawSingleInactive(
  renderCtx: DotRenderContext,
  pt: Point,
  pix: { x: number; y: number },
  opt: DrawDotsOptions,
): void {
  const isSubmerged = Boolean(opt.submergedDots?.some((s) => s.row === pt.row && s.col === pt.col));
  if (isSubmerged) {
    const isPlayer = Boolean(
      opt.submergedPlayerDots?.some((p) => p.point.row === pt.row && p.point.col === pt.col),
    );
    if (isPlayer) drawSubmergedPlayerDot(renderCtx, pix, renderCtx.playerRadius);
    else drawSubmergedDot(renderCtx, pix);
    return;
  }
  const isIce = Boolean(opt.iceDots?.some((ic) => ic.row === pt.row && ic.col === pt.col));
  if (isIce) drawIceDot(renderCtx, pix, Boolean(opt.pendingThaw));
  else drawInactive(renderCtx, pix);
}

export function drawFreeDotsLayer(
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
      const isWarning = Boolean(
        options.warningDots?.some((w) => w.row === pt.row && w.col === pt.col),
      );
      if (cell === 'empty') {
        if (isWarning) drawTideWarningHalo(renderCtx, pix);
        if (isTarget) drawPointToHitEmpty(renderCtx, pix);
        else drawEmpty(renderCtx, pix);
      } else {
        drawSingleInactive(renderCtx, pt, pix, options);
      }
    }
  }
}

export function drawPlayerDotsLayer(
  renderCtx: DotRenderContext,
  grid: Grid,
  layout: BoardLayout,
  options: DrawDotsOptions,
): void {
  for (let row = 0; row < layout.nbRow; row += 1) {
    for (let col = 0; col < layout.nbCol; col += 1) {
      const pt = createPoint(row, col);
      const cell = getCell(grid, pt);
      if (cell !== 'player1' && cell !== 'player2' && cell !== 'neutral') continue;
      const basePix = pointToPixel(pt, layout);
      const offset = resolvePointOffset(pt, options.animations);
      const pix = { x: basePix.x + offset.x, y: basePix.y + offset.y };
      const scale = resolvePointScale(pt, options.animations);
      const radius = renderCtx.playerRadius * scale;
      const isTarget = isTargetDot(pt, options);
      const color =
        cell === 'player1'
          ? renderCtx.palette.player1
          : cell === 'player2'
            ? renderCtx.palette.player2
            : renderCtx.palette.dotNeutral;
      renderCtx.ctx.fillStyle = color;
      renderCtx.ctx.beginPath();
      renderCtx.ctx.arc(pix.x, pix.y, radius, 0, Math.PI * 2);
      renderCtx.ctx.fill();
      if (cell === 'neutral') {
        renderCtx.ctx.strokeStyle = renderCtx.palette.dotNeutralBorder;
        renderCtx.ctx.lineWidth = 1.5;
        renderCtx.ctx.stroke();
      }
      if (isTarget) drawPointToHitRing(renderCtx, pix);
    }
  }
}
