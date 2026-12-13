import type { GoldSquareLabelAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { drawFloatingLabel } from './drawFloatingLabel.js';
import type { BoardPalette } from './types.js';

export interface DrawGoldSquareOptions {
  readonly animation?: GoldSquareLabelAnimation | null;
  readonly palette: BoardPalette;
}

export function drawGoldSquareIndicator(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawGoldSquareOptions,
): void {
  const { animation, palette } = options;
  if (!animation) return;
  const topLeft = pointToPixel(animation.square.topLeft, layout);
  const sizePx = animation.square.size * layout.cellSize;

  drawFloatingLabel(ctx, layout, {
    anchorX: topLeft.x + sizePx / 2,
    anchorY: topLeft.y + sizePx / 2,
    baseOffset: sizePx * 0.25,
    startMs: animation.startMs,
    durationMs: animation.durationMs,
    label: '+2',
    fillColor: palette.dotToHit,
    palette,
  });
}
