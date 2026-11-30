import { i18n } from '../../../shared/i18n/index.js';
import {
  computeProgress,
  easeOutQuad,
  isReducedMotionPreferred,
  type ComboAnimation,
} from '../animations/index.js';
import { COMBO_INDICATOR_ELEVATION_PX, COMBO_INDICATOR_MAX_OPACITY } from '../config/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawComboIndicatorOptions {
  readonly animation?: ComboAnimation | null;
  readonly palette: BoardPalette;
  readonly text?: string;
}

interface IndicatorCoords {
  readonly x: number;
  readonly y: number;
  readonly opacity: number;
}

function computeIndicatorCoords(anim: ComboAnimation, layout: BoardLayout): IndicatorCoords {
  const { square, startMs, durationMs } = anim;
  const topLeft = pointToPixel(square.topLeft, layout);
  const sizePx = square.size * layout.cellSize;
  const centerX = topLeft.x + sizePx / 2;
  const centerY = topLeft.y + sizePx / 2;

  const progress = computeProgress(startMs, Date.now(), durationMs);
  const opacity = Math.sin(progress * Math.PI) * COMBO_INDICATOR_MAX_OPACITY;

  const isReduced = isReducedMotionPreferred();
  const baseOffset = sizePx * 0.45;
  const rise = isReduced ? 0 : COMBO_INDICATOR_ELEVATION_PX * easeOutQuad(progress);
  const y = centerY - baseOffset - rise;

  return { x: centerX, y, opacity: Math.max(0, Math.min(COMBO_INDICATOR_MAX_OPACITY, opacity)) };
}

export function drawComboIndicator(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawComboIndicatorOptions,
): void {
  const { animation, palette } = options;
  if (!animation) return;

  const now = Date.now();
  if (now >= animation.startMs + animation.durationMs) return;

  const { x, y, opacity } = computeIndicatorCoords(animation, layout);
  if (opacity <= 0) return;

  const label = options.text ?? i18n.t('board.combo', { count: animation.count });
  const fontSize = Math.max(13, Math.round(layout.cellSize * 0.42));

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = `800 ${fontSize}px Outfit, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Crisp contrast shadow
  ctx.shadowColor = palette.comboShadow ?? palette.dotEmptyBorder;
  ctx.shadowBlur = 6;
  ctx.fillStyle = palette.player1;
  ctx.fillText(label, x, y);
  ctx.restore();
}
