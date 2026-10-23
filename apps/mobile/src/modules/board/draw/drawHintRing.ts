import type { Point } from '@fourandsquare/game-core';
import { isReducedMotionPreferred } from '../animations/index.js';
import { getPlayerDotRadius, getRingLineWidth } from '../config/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawHintRingOptions {
  readonly hintPoint?: Point | null;
  readonly palette: BoardPalette;
  readonly now?: number;
}

export function drawHintRing(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawHintRingOptions,
): void {
  const { hintPoint, palette, now } = options;
  if (!hintPoint) return;

  const pix = pointToPixel(hintPoint, layout);
  const dotStep = layout.dotCellSize ?? layout.cellSize;
  const playerRadius = getPlayerDotRadius(dotStep);
  const ringWidth = getRingLineWidth(dotStep);
  const outerRadius = playerRadius + Math.max(3.5, ringWidth * 1.5);
  const lineWidth = Math.max(1.5, ringWidth * 0.6);

  const reducedMotion = isReducedMotionPreferred();
  const time = now ?? Date.now();
  const opacity = reducedMotion ? 0.85 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time / 450));

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = palette.hintRing;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, outerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
