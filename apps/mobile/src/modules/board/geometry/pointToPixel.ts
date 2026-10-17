import type { Point } from '@fourandsquare/game-core';
import type { BoardLayout, PixelPoint } from './types.js';

export function pointToPixel(point: Point, layout: BoardLayout): PixelPoint {
  return {
    x: layout.originX + point.col * layout.cellSize,
    y: layout.originY + point.row * layout.cellSize,
  };
}
