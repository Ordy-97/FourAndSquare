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

export function drawPulsingRings(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: {
    readonly hintPoint?: Point | null;
    readonly pulsingCells?: readonly Point[];
    readonly palette: BoardPalette;
    readonly now?: number;
  },
): void {
  const seen = new Set<string>();
  const points: Point[] = [];
  if (options.hintPoint) {
    seen.add(`${options.hintPoint.row},${options.hintPoint.col}`);
    points.push(options.hintPoint);
  }
  for (const pt of options.pulsingCells ?? []) {
    const key = `${pt.row},${pt.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      points.push(pt);
    }
  }
  for (const pt of points) {
    drawHintRing(ctx, layout, { hintPoint: pt, palette: options.palette, now: options.now });
  }
}

function sortPixelsCyclically(
  pixels: readonly { readonly x: number; readonly y: number }[],
): readonly { readonly x: number; readonly y: number }[] {
  const cx = pixels.reduce((sum, p) => sum + p.x, 0) / pixels.length;
  const cy = pixels.reduce((sum, p) => sum + p.y, 0) / pixels.length;
  return [...pixels].sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx),
  );
}

export function drawHintSquare(
  ctx: CanvasRenderingContext2D,
  layout: BoardLayout,
  options: {
    readonly corners?: readonly Point[] | null;
    readonly palette: BoardPalette;
    readonly now?: number;
  },
): void {
  const { corners, palette, now } = options;
  if (!corners || corners.length !== 4) return;
  const reducedMotion = isReducedMotionPreferred();
  const time = now ?? Date.now();
  const opacity = reducedMotion ? 0.85 : 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time / 450));
  const pixels = sortPixelsCyclically(corners.map((pt) => pointToPixel(pt, layout)));
  const first = pixels[0];
  if (!first) return;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = palette.hintRing;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < pixels.length; i += 1) {
    const p = pixels[i];
    if (p) ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}
