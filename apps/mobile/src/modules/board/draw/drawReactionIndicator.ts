import type { ReactionLabelAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import { drawFloatingLabel } from './drawFloatingLabel.js';
import type { BoardPalette } from './types.js';

export interface DrawReactionIndicatorOptions {
  readonly animation?: ReactionLabelAnimation | null;
  readonly palette: BoardPalette;
}

function resolveReactionColor(tone: ReactionLabelAnimation['tone'], palette: BoardPalette): string {
  if (tone === 'secondary') return palette.player2;
  if (tone === 'warning') return palette.dotToHit;
  return palette.player1;
}

export function drawReactionIndicator(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawReactionIndicatorOptions,
): void {
  const { animation, palette } = options;
  if (!animation) return;
  const center = pointToPixel(animation.point, layout);

  drawFloatingLabel(ctx, layout, {
    anchorX: center.x,
    anchorY: center.y,
    baseOffset: layout.cellSize * 0.42,
    startMs: animation.startMs,
    durationMs: animation.durationMs,
    label: animation.text,
    fillColor: resolveReactionColor(animation.tone, palette),
    palette,
  });
}
