import { i18n } from '../../../shared/i18n/index.js';
import type { ComboAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { drawFloatingLabel } from './drawFloatingLabel.js';
import type { BoardPalette } from './types.js';

export interface DrawComboIndicatorOptions {
  readonly animation?: ComboAnimation | null;
  readonly palette: BoardPalette;
  readonly text?: string;
}

export function drawComboIndicator(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawComboIndicatorOptions,
): void {
  const { animation, palette } = options;
  if (!animation) return;
  const topLeft = pointToPixel(animation.square.topLeft, layout);
  const sizePx = animation.square.size * layout.cellSize;

  drawFloatingLabel(ctx, layout, {
    anchorX: topLeft.x + sizePx / 2,
    anchorY: topLeft.y + sizePx / 2,
    baseOffset: sizePx * 0.45,
    startMs: animation.startMs,
    durationMs: animation.durationMs,
    label: options.text ?? i18n.t('board.combo', { count: animation.count }),
    fillColor: palette.player1,
    palette,
  });
}
