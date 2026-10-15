import type { Grid, PlayerId, Point } from '../grid/index.js';
import { createPoint, getCell, isPointInBounds } from '../grid/index.js';
import { MIN_SQUARE_SIZE } from '../config/index.js';
import type { DetectSquaresOptions, Square } from './types.js';
import {
  createSquare,
  createSquareCorners,
  makeSquareKey,
  squareContainsCorner,
} from './squareUtils.js';

function getCandidateTopLefts(point: Point, size: number): readonly Point[] {
  return [
    createPoint(point.row, point.col),
    createPoint(point.row, point.col - size),
    createPoint(point.row - size, point.col),
    createPoint(point.row - size, point.col - size),
  ];
}

function areCornersCompleted(
  grid: Grid,
  corners: readonly [Point, Point, Point, Point],
  player: PlayerId,
): boolean {
  return corners.every(
    (corner) => isPointInBounds(corner, grid.nbRow, grid.nbCol) && getCell(grid, corner) === player,
  );
}

export function detectNewSquares(
  grid: Grid,
  placedPoint: Point,
  player: PlayerId,
  options: DetectSquaresOptions = {},
): readonly Square[] {
  const existingKeys = new Set((options.existingSquares ?? []).map((sq) => sq.key));
  const newSquares: Square[] = [];
  const maxSize = Math.max(grid.nbRow, grid.nbCol);

  for (let s = MIN_SQUARE_SIZE; s < maxSize; s += 1) {
    const candidates = getCandidateTopLefts(placedPoint, s);
    for (const topLeft of candidates) {
      const key = makeSquareKey(topLeft, s);
      if (existingKeys.has(key)) {
        continue;
      }
      const corners = createSquareCorners(topLeft, s);
      if (areCornersCompleted(grid, corners, player)) {
        const square = createSquare(topLeft, s, player);
        if (!options.pointToHit || squareContainsCorner(square, options.pointToHit)) {
          existingKeys.add(key);
          newSquares.push(square);
        }
      }
    }
  }
  return Object.freeze(newSquares);
}
