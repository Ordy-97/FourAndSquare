import type { PlayerId, Point } from '../grid/index.js';
import { createPoint, pointsEqual } from '../grid/index.js';
import type { Square } from './types.js';

export function makeSquareKey(topLeft: Point, size: number): string {
  return `${topLeft.row},${topLeft.col}:${size}`;
}

export function createSquareCorners(
  topLeft: Point,
  size: number,
): readonly [Point, Point, Point, Point] {
  const topRight = createPoint(topLeft.row, topLeft.col + size);
  const bottomLeft = createPoint(topLeft.row + size, topLeft.col);
  const bottomRight = createPoint(topLeft.row + size, topLeft.col + size);
  return Object.freeze([topLeft, topRight, bottomLeft, bottomRight]);
}

export function createSquare(topLeft: Point, size: number, player: PlayerId): Square {
  return Object.freeze({
    key: makeSquareKey(topLeft, size),
    topLeft,
    size,
    corners: createSquareCorners(topLeft, size),
    completedBy: player,
  });
}

export function squareContainsCorner(square: Square, point: Point): boolean {
  return square.corners.some((corner) => pointsEqual(corner, point));
}

export function isPointInSquare(
  square: { readonly topLeft: Point; readonly size: number },
  point: Point,
): boolean {
  return (
    point.row >= square.topLeft.row &&
    point.row <= square.topLeft.row + square.size &&
    point.col >= square.topLeft.col &&
    point.col <= square.topLeft.col + square.size
  );
}
