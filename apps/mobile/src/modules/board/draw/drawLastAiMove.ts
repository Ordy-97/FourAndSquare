import type { Point } from '@fourandsquare/game-core';
import { isReducedMotionPreferred } from '../animations/index.js';
import {
  getPlayerDotRadius,
  getRingLineWidth,
  MIN_GRID_SIZE_FOR_LAST_AI_MOVE,
} from '../config/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawLastAiMoveOptions {
  readonly lastAiMove?: Point | null;
  readonly palette: BoardPalette;
}

export function shouldDrawLastAiMove(layout: Pick<BoardLayout, 'nbRow' | 'nbCol'>): boolean {
  return (
    layout.nbRow >= MIN_GRID_SIZE_FOR_LAST_AI_MOVE || layout.nbCol >= MIN_GRID_SIZE_FOR_LAST_AI_MOVE
  );
}

export function drawLastAiMove(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: DrawLastAiMoveOptions,
): void {
  const { lastAiMove, palette } = options;
  if (!lastAiMove || !shouldDrawLastAiMove(layout)) return;

  // Static ring marker (no animation/blur), compliant with prefers-reduced-motion
  void isReducedMotionPreferred();

  const pix = pointToPixel(lastAiMove, layout);
  const dotStep = layout.dotCellSize ?? layout.cellSize;
  const playerRadius = getPlayerDotRadius(dotStep);
  const ringWidth = getRingLineWidth(dotStep);
  const outerRadius = playerRadius + Math.max(3.5, ringWidth * 1.5);
  const lineWidth = Math.max(1.5, ringWidth * 0.6);

  ctx.save();
  ctx.strokeStyle = palette.player2;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(pix.x, pix.y, outerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
