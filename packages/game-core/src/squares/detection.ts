import type { Grid, PlayerId, Point } from '../grid/index.js';
import { createPoint, getCell, isPointInBounds } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import { isSquareSizeAllowed, MIN_SQUARE_SIZE } from '../config/index.js';
import type { DetectSquaresOptions, Square } from './types.js';
import {
  createSquare,
  createSquareCorners,
  makeSquareKey,
  squareContainsCorner,
} from './squareUtils.js';
import { detectTiltedSquares } from './detectionTilted.js';

function getCandidateTopLefts(point: Point, size: number): readonly Point[] {
  return [
    createPoint(point.row, point.col),
    createPoint(point.row, point.col - size),
    createPoint(point.row - size, point.col),
    createPoint(point.row - size, point.col - size),
  ];
}

export function areCornersCompleted(
  grid: Grid,
  corners: readonly [Point, Point, Point, Point],
  player: PlayerId,
): boolean {
  return corners.every((corner) => {
    if (!isPointInBounds(corner, grid.nbRow, grid.nbCol)) return false;
    const cell = getCell(grid, corner);
    return cell === player || cell === 'neutral';
  });
}

export function isTiltedAllowed(config?: LevelConfig): boolean {
  if (!config) return false;
  if (config.allowTilted === true) return true;
  if (config.shape?.shape === 'tilted') return true;
  if (config.objective?.type === 'shape' && config.objective.shape === 'tilted') return true;
  return false;
}

export function isSquareMatchingShape(square: Square, shape: 'tilted' | 'size3'): boolean {
  if (shape === 'tilted') {
    return Boolean(square.isTilted);
  }
  return !square.isTilted && square.size === 3;
}

export function detectNewSquares(
  grid: Grid,
  placedPoint: Point,
  player: PlayerId,
  options: DetectSquaresOptions = {},
): readonly Square[] {
  const existingKeys = new Set((options.existingSquares ?? []).map((sq) => sq.key));
  const newSquares: Square[] = [];
  const maxSize = Math.min(grid.nbRow, grid.nbCol);

  for (let s = MIN_SQUARE_SIZE; s < maxSize; s += 1) {
    const counted = isSquareSizeAllowed(s, options.squareSizes);
    const candidates = getCandidateTopLefts(placedPoint, s);
    for (const topLeft of candidates) {
      const key = makeSquareKey(topLeft, s);
      if (existingKeys.has(key)) continue;
      const corners = createSquareCorners(topLeft, s);
      if (areCornersCompleted(grid, corners, player)) {
        const square = createSquare(topLeft, s, player, counted);
        if (!options.pointToHit || squareContainsCorner(square, options.pointToHit)) {
          existingKeys.add(key);
          newSquares.push(square);
        }
      }
    }
  }

  if (options.allowTilted) {
    const tilted = detectTiltedSquares({
      grid,
      placedPoint,
      player,
      existingKeys,
      pointToHit: options.pointToHit,
      areCornersCompletedFn: areCornersCompleted,
    });
    newSquares.push(...tilted);
  }

  return Object.freeze(newSquares);
}
