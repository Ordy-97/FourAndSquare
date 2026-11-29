import type { DotRenderContext } from './types.js';
import type { PixelPoint } from '../geometry/index.js';

export function drawInactive(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius, palette } = renderCtx;
  ctx.fillStyle = palette.dotInactive;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = palette.dotInactive;
  ctx.lineWidth = Math.max(2, playerRadius * 0.22);
  const d = playerRadius * 0.85;
  ctx.beginPath();
  ctx.moveTo(pix.x - d, pix.y - d);
  ctx.lineTo(pix.x + d, pix.y + d);
  ctx.moveTo(pix.x + d, pix.y - d);
  ctx.lineTo(pix.x - d, pix.y + d);
  ctx.stroke();
}

export function drawPointToHitEmpty(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius, palette } = renderCtx;
  ctx.strokeStyle = palette.dotToHit;
  ctx.lineWidth = Math.max(2, playerRadius * 0.2);
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 1.3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = palette.dotToHit;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 0.7, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPointToHitRing(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius, palette } = renderCtx;
  ctx.strokeStyle = palette.dotToHit;
  ctx.lineWidth = Math.max(2, playerRadius * 0.2);
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 1.35, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawEmpty(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, emptyRadius, palette } = renderCtx;
  ctx.save();
  ctx.fillStyle = palette.dotEmptyBorder;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, emptyRadius + 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.dotEmpty;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, emptyRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawIceDot(
  renderCtx: DotRenderContext,
  pix: PixelPoint,
  isHighlighted = false,
): void {
  const { ctx, playerRadius } = renderCtx;
  ctx.save();
  if (isHighlighted) {
    ctx.fillStyle = 'rgba(0, 229, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(pix.x, pix.y, playerRadius * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(129, 212, 250, 0.35)';
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 1.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4fc3f7';
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, playerRadius * 0.18);
  const arm = playerRadius * 0.55;
  ctx.beginPath();
  ctx.moveTo(pix.x - arm, pix.y);
  ctx.lineTo(pix.x + arm, pix.y);
  ctx.moveTo(pix.x, pix.y - arm);
  ctx.lineTo(pix.x, pix.y + arm);
  ctx.stroke();
  ctx.restore();
}

export function drawSubmergedDot(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius } = renderCtx;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 148, 136, 0.2)';
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0d9488';
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSubmergedPlayerDot(
  renderCtx: DotRenderContext,
  pix: PixelPoint,
  radius: number,
): void {
  const { ctx } = renderCtx;
  ctx.save();
  ctx.fillStyle = 'rgba(100, 116, 139, 0.45)';
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#0d9488';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, radius * 1.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawTideWarningHalo(renderCtx: DotRenderContext, pix: PixelPoint): void {
  const { ctx, playerRadius } = renderCtx;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 148, 136, 0.35)';
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, playerRadius * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
