import { computeProgress, easeOutQuad, isReducedMotionPreferred } from '../animations/index.js';
import { COMBO_INDICATOR_ELEVATION_PX, COMBO_INDICATOR_MAX_OPACITY } from '../config/index.js';
import type { BoardLayout } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface FloatingLabelParams {
  readonly anchorX: number;
  readonly anchorY: number;
  readonly baseOffset: number;
  readonly startMs: number;
  readonly durationMs: number;
  readonly label: string;
  readonly fillColor: string;
  readonly palette: BoardPalette;
}

function computeClampedLabelBox(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  params: FloatingLabelParams,
  fontSize: number,
) {
  const progress = computeProgress(params.startMs, Date.now(), params.durationMs);
  const rise = isReducedMotionPreferred()
    ? 0
    : COMBO_INDICATOR_ELEVATION_PX * easeOutQuad(progress);
  const textWidth =
    typeof ctx.measureText === 'function'
      ? ctx.measureText(params.label).width
      : params.label.length * fontSize * 0.56;
  const halfW = Math.min(layout.width / 2 - 6, textWidth / 2 + 8);
  const halfH = fontSize / 2 + 4;
  const margin = 6;
  const minX = margin + halfW;
  const maxX = Math.max(minX, layout.width - margin - halfW);
  const x = Math.min(maxX, Math.max(minX, params.anchorX));
  const rawY = params.anchorY - params.baseOffset - rise;
  const preferredY =
    rawY < margin + halfH ? params.anchorY + params.baseOffset * 0.8 + halfH : rawY;
  const minY = margin + halfH;
  const maxY = Math.max(minY, layout.height - margin - halfH);
  const y = Math.min(maxY, Math.max(minY, preferredY));
  return { x, y, halfW, halfH };
}

function drawPillBackground(
  ctx: CanvasRenderingContext2D,
  box: { readonly x: number; readonly y: number; readonly halfW: number; readonly halfH: number },
  palette: BoardPalette,
  borderColor: string,
): void {
  if (typeof ctx.beginPath !== 'function' || typeof ctx.fill !== 'function') return;
  const rx = box.x - box.halfW;
  const ry = box.y - box.halfH;
  const w = box.halfW * 2;
  const h = box.halfH * 2;
  ctx.save();
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(rx, ry, w, h, Math.min(box.halfH, 8));
  else if (typeof ctx.rect === 'function') ctx.rect(rx, ry, w, h);
  ctx.fillStyle = palette.dotEmptyBorder;
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = borderColor;
  ctx.stroke?.();
  ctx.restore();
}

export function drawFloatingLabel(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  params: FloatingLabelParams,
): void {
  const now = Date.now();
  if (now >= params.startMs + params.durationMs) return;

  const progress = computeProgress(params.startMs, now, params.durationMs);
  const opacity = Math.max(
    0,
    Math.min(
      COMBO_INDICATOR_MAX_OPACITY,
      Math.sin(progress * Math.PI) * COMBO_INDICATOR_MAX_OPACITY,
    ),
  );
  if (opacity <= 0) return;

  const fontSize = Math.max(11, Math.min(14, Math.round(layout.cellSize * 0.28)));
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = `800 ${fontSize}px Outfit, sans-serif`;
  const box = computeClampedLabelBox(ctx, layout, params, fontSize);
  drawPillBackground(ctx, box, params.palette, params.fillColor);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowBlur = 0;
  ctx.fillStyle = params.fillColor;
  ctx.fillText(params.label, box.x, box.y);
  ctx.restore();
}
