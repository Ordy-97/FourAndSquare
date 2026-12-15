import type { Square } from '@fourandsquare/game-core';
import {
  computeProgress,
  easeOutQuad,
  isReducedMotionPreferred,
  type SquareAnimation,
} from '../animations/index.js';
import {
  DENSE_SQUARES_THRESHOLD,
  SQUARE_OUTLINE_BASE_OPACITY,
  SQUARE_OUTLINE_DENSE_OPACITY,
  SQUARE_OUTLINE_WIDTH,
} from '../config/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { pointToPixel } from '../geometry/index.js';
import type { BoardPalette } from './types.js';

interface SquareRenderParams {
  readonly ctx: CanvasRenderingContext2D;
  readonly sq: Square;
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
  readonly baseOpacity: number;
  readonly anim?: SquareAnimation;
}

export interface DrawSquaresOptions {
  readonly palette: BoardPalette;
  readonly animations?: readonly SquareAnimation[];
}

function strokeOrFillRect(
  ctx: CanvasRenderingContext2D,
  sq: Square,
  layout: BoardLayout,
  fillStyle?: string,
): void {
  const topLeft = pointToPixel(sq.topLeft, layout);
  const sizePx = sq.size * layout.cellSize;
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fillRect(topLeft.x, topLeft.y, sizePx, sizePx);
  }
  ctx.strokeRect(topLeft.x, topLeft.y, sizePx, sizePx);
}

function renderSquareOutline(params: SquareRenderParams): void {
  const { ctx, sq, layout, palette, baseOpacity, anim } = params;
  const counted = sq.counted !== false;
  const isP1 = sq.completedBy === 'player1';
  const borderColor = !counted
    ? (palette.uncountedSquareBorder ?? palette.dotInactive)
    : isP1
      ? palette.squareBorder1
      : palette.squareBorder2;

  const isReduced = isReducedMotionPreferred();
  const progress = anim ? computeProgress(anim.startMs, Date.now(), anim.durationMs) : 1;
  const alpha = isReduced ? 1 : easeOutQuad(progress);

  ctx.save();
  ctx.globalAlpha = baseOpacity * alpha;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = SQUARE_OUTLINE_WIDTH;
  if (!counted) ctx.setLineDash([4, 3]);

  if (sq.isTilted && sq.corners) {
    const [c0, c1, c2, c3] = sq.corners;
    const p0 = pointToPixel(c0, layout);
    const p1 = pointToPixel(c1, layout);
    const p2 = pointToPixel(c2, layout);
    const p3 = pointToPixel(c3, layout);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.stroke();
  } else {
    strokeOrFillRect(ctx, sq, layout, !counted ? palette.uncountedSquareFill : undefined);
  }
  ctx.restore();
}

export function drawSquares(
  ctx: CanvasRenderingContext2D,
  squares: readonly Square[],
  layout: BoardLayout,
  options: DrawSquaresOptions,
): void {
  const { palette, animations = [] } = options;
  const baseOpacity =
    squares.length > DENSE_SQUARES_THRESHOLD
      ? SQUARE_OUTLINE_DENSE_OPACITY
      : SQUARE_OUTLINE_BASE_OPACITY;

  ctx.save();
  for (const sq of squares) {
    const anim = animations.find((a) => a.square.key === sq.key);
    renderSquareOutline({ ctx, sq, layout, palette, baseOpacity, anim });
  }
  ctx.restore();
}
