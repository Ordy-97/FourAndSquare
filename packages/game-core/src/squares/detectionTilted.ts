import type { Grid, PlayerId, Point } from '../grid/index.js';
import { createPoint } from '../grid/index.js';
import type { Square } from './types.js';
import {
  createTiltedSquare,
  createTiltedSquareCorners,
  makeTiltedSquareKey,
  squareContainsCorner,
} from './squareUtils.js';

export interface DetectTiltedParams {
  readonly grid: Grid;
  readonly placedPoint: Point;
  readonly player: PlayerId;
  readonly existingKeys: Set<string>;
  readonly pointToHit?: Point | null;
  readonly areCornersCompletedFn?: (
    grid: Grid,
    corners: readonly [Point, Point, Point, Point],
    player: PlayerId,
  ) => boolean;
}

function getCandidateTiltedC0(p: Point, dr: number, dc: number): readonly Point[] {
  return [
    createPoint(p.row, p.col),
    createPoint(p.row - dr, p.col - dc),
    createPoint(p.row - dr - dc, p.col - dc + dr),
    createPoint(p.row - dc, p.col + dr),
  ];
}

export function detectTiltedSquares(params: DetectTiltedParams): readonly Square[] {
  const { grid, placedPoint, player, existingKeys, pointToHit, areCornersCompletedFn } = params;
  const newSquares: Square[] = [];
  const maxDim = Math.max(grid.nbRow, grid.nbCol);

  for (let dr = 1; dr < maxDim; dr += 1) {
    for (let dc = 1; dc < maxDim; dc += 1) {
      if (dr + dc >= maxDim) continue;
      const candidates = getCandidateTiltedC0(placedPoint, dr, dc);
      for (const c0 of candidates) {
        const key = makeTiltedSquareKey(c0, dr, dc);
        if (existingKeys.has(key)) continue;
        const corners = createTiltedSquareCorners(c0, dr, dc);
        if (areCornersCompletedFn && areCornersCompletedFn(grid, corners, player)) {
          const square = createTiltedSquare(c0, dr, dc, player);
          if (!pointToHit || squareContainsCorner(square, pointToHit)) {
            existingKeys.add(key);
            newSquares.push(square);
          }
        }
      }
    }
  }

  return newSquares;
}
