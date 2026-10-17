import type { GameState, Point, VisualAid } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { drawAids } from './drawAids.js';
import { drawDots } from './drawDots.js';
import { drawGrid } from './drawGrid.js';
import { drawSquares } from './drawSquares.js';
import type { BoardPalette } from './types.js';

export interface RenderBoardParams {
  readonly canvas: HTMLCanvasElement;
  readonly state: GameState;
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
  readonly showAids?: boolean;
  readonly aids?: readonly VisualAid[];
  readonly pressedPoint?: Point | null;
}

export function renderBoard(params: RenderBoardParams): void {
  const { canvas, state, layout, palette, showAids, aids = [], pressedPoint } = params;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const targetPxWidth = Math.round(layout.width * dpr);
  const targetPxHeight = Math.round(layout.height * dpr);

  if (canvas.width !== targetPxWidth || canvas.height !== targetPxHeight) {
    canvas.width = targetPxWidth;
    canvas.height = targetPxHeight;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, layout.width, layout.height);

  drawGrid(ctx, layout, palette);
  drawSquares(ctx, state.completedSquares, layout, palette);

  if (showAids) {
    drawAids(ctx, { aids, activePlayer: state.activePlayer, layout, palette });
  }

  drawDots(ctx, state.grid, layout, { palette, pressedPoint });

  ctx.restore();
}
