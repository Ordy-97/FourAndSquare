import type { GameState, Point, VisualAid } from '@fourandsquare/game-core';
import type { BoardAnimation, PointAnimation, SquareAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { drawAids } from './drawAids.js';
import { drawDots } from './drawDots.js';
import { drawGrid } from './drawGrid.js';
import { drawLastAiMove } from './drawLastAiMove.js';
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
  readonly animations?: readonly BoardAnimation[];
  readonly lastAiMove?: Point | null;
}

export function renderBoard(params: RenderBoardParams): void {
  const {
    canvas,
    state,
    layout,
    palette,
    showAids,
    aids = [],
    pressedPoint,
    animations = [],
    lastAiMove,
  } = params;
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

  const squareAnims = animations.filter((a): a is SquareAnimation => a.type === 'square_formed');
  const pointAnims = animations.filter((a): a is PointAnimation => a.type === 'point_placed');

  drawGrid(ctx, layout, palette);
  drawSquares(ctx, state.completedSquares, layout, { palette, animations: squareAnims });

  if (showAids) {
    drawAids(ctx, { aids, activePlayer: state.activePlayer, layout, palette });
  }

  drawDots(ctx, state.grid, layout, { palette, pressedPoint, animations: pointAnims });
  drawLastAiMove(ctx, layout, { lastAiMove, palette });

  ctx.restore();
}
