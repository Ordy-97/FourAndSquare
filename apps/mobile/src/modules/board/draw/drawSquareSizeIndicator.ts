import type { SquareSizeLabelAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { drawFloatingLabel } from './drawFloatingLabel.js';
import type { BoardPalette } from './types.js';

export interface DrawSquareSizeOptions {
  readonly animation?: SquareSizeLabelAnimation | null;
  readonly palette: BoardPalette;
}

export function drawSquareSizeIndicator(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawSquareSizeOptions,
): void {
  const { animation, palette } = options;
  if (!animation) return;
  const topLeft = pointToPixel(animation.square.topLeft, layout);
  const sizePx = animation.square.size * layout.cellSize;
  const fill = animation.square.completedBy === 'player1' ? palette.player1 : palette.player2;

  drawFloatingLabel(ctx, layout, {
    anchorX: topLeft.x + sizePx / 2,
    anchorY: topLeft.y + sizePx / 2,
    baseOffset: 0,
    startMs: animation.startMs,
    durationMs: animation.durationMs,
    label: `${animation.square.size}×${animation.square.size}`,
    fillColor: fill,
    palette,
  });
}
