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

  const isReduced = isReducedMotionPreferred();
  const rise = isReduced ? 0 : COMBO_INDICATOR_ELEVATION_PX * easeOutQuad(progress);
  const y = params.anchorY - params.baseOffset - rise;
  const fontSize = Math.max(13, Math.round(layout.cellSize * 0.42));

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = `800 ${fontSize}px Outfit, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = params.palette.comboShadow ?? params.palette.dotEmptyBorder;
  ctx.shadowBlur = 6;
  ctx.fillStyle = params.fillColor;
  ctx.fillText(params.label, params.anchorX, y);
  ctx.restore();
}
