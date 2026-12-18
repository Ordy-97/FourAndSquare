import type { BoardAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { drawComboIndicator } from './drawComboIndicator.js';
import { drawGoldSquareIndicator } from './drawGoldSquareIndicator.js';
import { drawReactionIndicator } from './drawReactionIndicator.js';
import { drawSquareSizeIndicator } from './drawSquareSizeIndicator.js';
import { drawTacticalIndicator } from './drawTacticalIndicator.js';
import type { BoardPalette } from './types.js';

function findActiveAnim<T extends BoardAnimation['type']>(
  animations: readonly BoardAnimation[],
  type: T,
  now: number,
): Extract<BoardAnimation, { type: T }> | undefined {
  return [...animations]
    .reverse()
    .find(
      (a): a is Extract<BoardAnimation, { type: T }> =>
        a.type === type && now < a.startMs + a.durationMs,
    );
}

export function drawFloatingOverlay(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  palette: BoardPalette,
  opts: { readonly animations: readonly BoardAnimation[]; readonly suppressTactical?: boolean },
): void {
  const now = Date.now();
  const sizeAnim = findActiveAnim(opts.animations, 'square_size_label', now);
  if (sizeAnim) drawSquareSizeIndicator(ctx, layout, { animation: sizeAnim, palette });
  const goldAnim = findActiveAnim(opts.animations, 'gold_bonus_label', now);
  if (goldAnim) drawGoldSquareIndicator(ctx, layout, { animation: goldAnim, palette });
  const reactionAnim = findActiveAnim(opts.animations, 'reaction_label', now);
  if (reactionAnim) {
    drawReactionIndicator(ctx, layout, { animation: reactionAnim, palette });
    return;
  }
  const comboAnim = findActiveAnim(opts.animations, 'combo_indicator', now);
  if (comboAnim) {
    drawComboIndicator(ctx, layout, { animation: comboAnim, palette });
    return;
  }
  if (opts.suppressTactical) return;
  const tacticalAnim = findActiveAnim(opts.animations, 'tactical_label', now);
  if (tacticalAnim) drawTacticalIndicator(ctx, layout, { animation: tacticalAnim, palette });
}
