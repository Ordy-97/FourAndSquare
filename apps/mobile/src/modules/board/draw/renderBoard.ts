import type { GameState, Point, VisualAid } from '@fourandsquare/game-core';
import type {
  BoardAnimation,
  ComboAnimation,
  PointAnimation,
  PointShakeAnimation,
  SquareAnimation,
} from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { drawAids } from './drawAids.js';
import { drawComboIndicator } from './drawComboIndicator.js';
import { drawDots } from './drawDots.js';
import { drawGrid } from './drawGrid.js';
import { drawHintRing } from './drawHintRing.js';
import { drawLastAiMove } from './drawLastAiMove.js';
import { drawSquares } from './drawSquares.js';
import { drawWinnerIllumination } from './drawWinnerIllumination.js';
import type { BoardPalette } from './types.js';

export interface BoardIllumination {
  readonly winner: 'player1' | 'player2';
  readonly progress: number;
  readonly isVictory: boolean;
}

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
  readonly hintPoint?: Point | null;
  readonly illumination?: BoardIllumination | null;
}

function setupCanvasContext(
  canvas: HTMLCanvasElement,
  layout: BoardLayout,
): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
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
  return ctx;
}

function drawBoardLayers(ctx: CanvasRenderingContext2D, params: RenderBoardParams): void {
  const { state, layout, palette, showAids, aids = [], pressedPoint, animations = [] } = params;
  const squareAnims = animations.filter((a): a is SquareAnimation => a.type === 'square_formed');
  const pointAnims = animations.filter(
    (a): a is PointAnimation | PointShakeAnimation =>
      a.type === 'point_placed' || a.type === 'point_shake',
  );

  drawGrid(ctx, layout, palette);
  drawSquares(ctx, state.completedSquares, layout, { palette, animations: squareAnims });
  if (params.illumination) {
    drawWinnerIllumination(ctx, {
      squares: state.completedSquares,
      layout,
      palette,
      progress: params.illumination.progress,
      isVictory: params.illumination.isVictory,
      winner: params.illumination.winner,
    });
  }
  if (showAids) drawAids(ctx, { aids, activePlayer: state.activePlayer, layout, palette });
  drawDots(ctx, state.grid, layout, {
    palette,
    pressedPoint,
    pointToHit: state.config.pointToHit,
    animations: pointAnims,
  });
  drawLastAiMove(ctx, layout, { lastAiMove: params.lastAiMove, palette });
  drawHintRing(ctx, layout, { hintPoint: params.hintPoint, palette });

  const comboAnim = animations.find((a): a is ComboAnimation => a.type === 'combo_indicator');
  if (comboAnim) {
    drawComboIndicator(ctx, layout, { animation: comboAnim, palette });
  }
}

export function renderBoard(params: RenderBoardParams): void {
  const ctx = setupCanvasContext(params.canvas, params.layout);
  if (!ctx) return;
  drawBoardLayers(ctx, params);
  ctx.restore();
}
