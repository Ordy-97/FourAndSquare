import { i18n } from '../../../shared/i18n/index.js';
import type { TacticalLabelAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { drawFloatingLabel } from './drawFloatingLabel.js';
import type { BoardPalette } from './types.js';

export interface DrawTacticalIndicatorOptions {
  readonly animation?: TacticalLabelAnimation | null;
  readonly palette: BoardPalette;
  readonly text?: string;
}

export function resolveTacticalLabelText(labelType: TacticalLabelAnimation['labelType']): string {
  return i18n.t(`board.tactical.${labelType}`);
}

export function drawTacticalIndicator(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawTacticalIndicatorOptions,
): void {
  const { animation, palette } = options;
  if (!animation) return;
  const center = pointToPixel(animation.point, layout);
  const fillColor = animation.player === 'player1' ? palette.player1 : palette.player2;

  drawFloatingLabel(ctx, layout, {
    anchorX: center.x,
    anchorY: center.y,
    baseOffset: layout.cellSize * 0.45,
    startMs: animation.startMs,
    durationMs: animation.durationMs,
    label: options.text ?? resolveTacticalLabelText(animation.labelType),
    fillColor,
    palette,
  });
}
