import type { PlayerId, Point } from '../grid/index.js';
import { createPoint, pointsEqual } from '../grid/index.js';
import type { Square } from './types.js';

export function makeSquareKey(topLeft: Point, size: number): string {
  return `${topLeft.row},${topLeft.col}:${size}`;
}

export function makeTiltedSquareKey(c0: Point, dr: number, dc: number): string {
  return `tilted:${c0.row},${c0.col}:${dr},${dc}`;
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

export function createTiltedSquareCorners(
  c0: Point,
  dr: number,
  dc: number,
): readonly [Point, Point, Point, Point] {
  const c1 = createPoint(c0.row + dr, c0.col + dc);
  const c2 = createPoint(c0.row + dr + dc, c0.col + dc - dr);
  const c3 = createPoint(c0.row + dc, c0.col - dr);
  return Object.freeze([c0, c1, c2, c3]);
}

export function createSquare(
  topLeft: Point,
  size: number,
  player: PlayerId,
  counted = true,
): Square {
  const base = {
    key: makeSquareKey(topLeft, size),
    topLeft,
    size,
    corners: createSquareCorners(topLeft, size),
    completedBy: player,
    isTilted: false,
  };
  return Object.freeze(counted ? base : { ...base, counted: false });
}

export function createTiltedSquare(c0: Point, dr: number, dc: number, player: PlayerId): Square {
  return Object.freeze({
    key: makeTiltedSquareKey(c0, dr, dc),
    topLeft: c0,
    size: Math.round(Math.hypot(dr, dc)),
    corners: createTiltedSquareCorners(c0, dr, dc),
    completedBy: player,
    isTilted: true,
  });
}

export function squareContainsCorner(square: Square, point: Point): boolean {
  return square.corners.some((corner) => pointsEqual(corner, point));
}

export function isPointInSquare(
  square: {
    readonly topLeft: Point;
    readonly size: number;
    readonly corners?: readonly [Point, Point, Point, Point];
    readonly isTilted?: boolean;
  },
  point: Point,
): boolean {
  if (square.isTilted && square.corners) {
    const [c0, c1, c2, c3] = square.corners;
    const edges: readonly (readonly [Point, Point])[] = [
      [c0, c1],
      [c1, c2],
      [c2, c3],
      [c3, c0],
    ];
    return edges.every(([a, b]) => {
      const dr = b.row - a.row;
      const dc = b.col - a.col;
      return dc * (point.row - a.row) - dr * (point.col - a.col) >= 0;
    });
  }
  return (
    point.row >= square.topLeft.row &&
    point.row <= square.topLeft.row + square.size &&
    point.col >= square.topLeft.col &&
    point.col <= square.topLeft.col + square.size
  );
}
