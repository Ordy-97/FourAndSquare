import type { Point } from './types.js';

export function createPoint(row: number, col: number): Point {
  return Object.freeze({ row, col });
}

export function pointsEqual(first: Point, second: Point): boolean {
  return first.row === second.row && first.col === second.col;
}

export function pointToKey(point: Point): string {
  return `${point.row},${point.col}`;
}

export function isPointInBounds(point: Point, nbRow: number, nbCol: number): boolean {
  return point.row >= 0 && point.row < nbRow && point.col >= 0 && point.col < nbCol;
}
