import type { PlayerId, VisualAid } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

export interface DrawAidsParams {
  readonly aids: readonly VisualAid[];
  readonly activePlayer: PlayerId;
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
}

export function drawAids(ctx: CanvasRenderingContext2D, params: DrawAidsParams): void {
  const { aids, activePlayer, layout, palette } = params;
  if (aids.length === 0) return;

  ctx.save();
  ctx.strokeStyle = activePlayer === 'player1' ? palette.visualAids1 : palette.visualAids2;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);

  for (const [p1, p2] of aids) {
    const pt1 = pointToPixel(p1, layout);
    const pt2 = pointToPixel(p2, layout);
    ctx.beginPath();
    ctx.moveTo(pt1.x, pt1.y);
    ctx.lineTo(pt2.x, pt2.y);
    ctx.stroke();
  }

  ctx.restore();
}
