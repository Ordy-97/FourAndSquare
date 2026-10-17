import type { Point } from '@fourandsquare/game-core';
import { createPoint } from '@fourandsquare/game-core';
import { clamp } from '../config/index.js';
import { pointToPixel } from './pointToPixel.js';
import type { BoardLayout } from './types.js';

const MIN_TOUCH_RADIUS = 22;

export function resolveTolerance(cellSize: number, customTolerance?: number): number {
  if (customTolerance !== undefined) return customTolerance;
  const halfStep = cellSize * 0.48;
  return cellSize >= 44 ? Math.min(MIN_TOUCH_RADIUS, halfStep) : halfStep;
}

export function pixelToNearestPoint(
  x: number,
  y: number,
  layout: BoardLayout,
  customTolerance?: number,
): Point | null {
  if (layout.cellSize <= 0) return null;
  if (x < 0 || x > layout.width || y < 0 || y > layout.height) return null;

  const rawCol = Math.round((x - layout.originX) / layout.cellSize);
  const rawRow = Math.round((y - layout.originY) / layout.cellSize);

  const col = clamp(rawCol, 0, layout.nbCol - 1);
  const row = clamp(rawRow, 0, layout.nbRow - 1);

  const candidate = createPoint(row, col);
  const center = pointToPixel(candidate, layout);
  const distance = Math.hypot(x - center.x, y - center.y);
  const baseTolerance = resolveTolerance(layout.cellSize, customTolerance);
  const tolerance =
    customTolerance !== undefined ? customTolerance : Math.max(baseTolerance, layout.originX);

  if (distance > tolerance) {
    return null;
  }

  return candidate;
}
