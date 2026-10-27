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
