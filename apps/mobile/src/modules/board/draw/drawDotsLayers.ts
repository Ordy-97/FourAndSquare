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

function isPointInList(pt: Point, list?: readonly Point[]): boolean {
  return Boolean(list?.some((item) => item.row === pt.row && item.col === pt.col));
}

function drawPendingRing(
  renderCtx: DotRenderContext,
  pix: { x: number; y: number },
  radius: number,
  color: string,
): void {
  const { ctx } = renderCtx;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([3, 2]);
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, radius + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function resolvePlayerDotColor(
  cell: 'player1' | 'player2' | 'neutral',
  palette: DotRenderContext['palette'],
): string {
  if (cell === 'player1') return palette.player1;
  if (cell === 'player2') return palette.player2;
  return palette.dotNeutral;
}

function drawSinglePlayerDot(
  renderCtx: DotRenderContext,
  dot: { readonly pt: Point; readonly cell: 'player1' | 'player2' | 'neutral' },
  layout: BoardLayout,
  options: DrawDotsOptions,
): void {
  const { pt, cell } = dot;
  const basePix = pointToPixel(pt, layout);
  const offset = resolvePointOffset(pt, options.animations);
  const pix = { x: basePix.x + offset.x, y: basePix.y + offset.y };
  const radius = renderCtx.playerRadius * resolvePointScale(pt, options.animations);
  const isPending = isPointInList(pt, options.pendingPoints);
  const color = resolvePlayerDotColor(cell, renderCtx.palette);

  renderCtx.ctx.save();
  if (isPending) renderCtx.ctx.globalAlpha = 0.78;
  renderCtx.ctx.fillStyle = color;
  renderCtx.ctx.beginPath();
  renderCtx.ctx.arc(pix.x, pix.y, radius, 0, Math.PI * 2);
  renderCtx.ctx.fill();
  renderCtx.ctx.restore();
  if (isPending) drawPendingRing(renderCtx, pix, radius, color);
  if (cell === 'neutral') {
    renderCtx.ctx.strokeStyle = renderCtx.palette.dotNeutralBorder;
    renderCtx.ctx.lineWidth = 1.5;
    renderCtx.ctx.stroke();
  }
  if (isTargetDot(pt, options)) drawPointToHitRing(renderCtx, pix);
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
      drawSinglePlayerDot(renderCtx, { pt, cell }, layout, options);
    }
  }
}
