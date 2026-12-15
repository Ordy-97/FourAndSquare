import type { Point } from '../../grid/index.js';
import { pointToKey } from '../../grid/index.js';
import type { ConstructionStrategy } from '../types.js';
import type { ScannedSquare } from './squareScanner.js';

function filterSimpleAlignment(scannedSquares: readonly ScannedSquare[]): Point[] {
  const points: Point[] = [];
  const seen = new Set<string>();

  for (const sq of scannedSquares) {
    if (
      sq.ownedCorners.length === 1 &&
      sq.opponentCorners.length === 0 &&
      sq.inactiveCorners.length === 0
    ) {
      const owned = sq.ownedCorners[0];
      if (!owned) {
        continue;
      }
      for (const pt of sq.emptyCorners) {
        if (pt.row === owned.row || pt.col === owned.col) {
          const key = pointToKey(pt);
          if (!seen.has(key)) {
            seen.add(key);
            points.push(pt);
          }
        }
      }
    }
  }

  return points;
}

function filterSmallAdjacent(scannedSquares: readonly ScannedSquare[]): Point[] {
  const points: Point[] = [];
  const seen = new Set<string>();
  const minSize = scannedSquares.reduce((m, sq) => Math.min(m, sq.size), Infinity);

  for (const sq of scannedSquares) {
    if (
      sq.size === minSize &&
      sq.ownedCorners.length === 1 &&
      sq.opponentCorners.length === 0 &&
      sq.inactiveCorners.length === 0
    ) {
      const owned = sq.ownedCorners[0];
      if (!owned) {
        continue;
      }
      for (const pt of sq.emptyCorners) {
        const isAdjacent = Math.abs(pt.row - owned.row) + Math.abs(pt.col - owned.col) === minSize;
        if (isAdjacent) {
          const key = pointToKey(pt);
          if (!seen.has(key)) {
            seen.add(key);
            points.push(pt);
          }
        }
      }
    }
  }

  return points;
}

function isSabotageSquare(sq: ScannedSquare): boolean {
  return (
    sq.opponentCorners.length === 2 &&
    sq.ownedCorners.length === 0 &&
    sq.inactiveCorners.length === 0
  );
}

function isActiveSquare(sq: ScannedSquare): boolean {
  return (
    sq.ownedCorners.length >= 1 &&
    sq.opponentCorners.length === 0 &&
    sq.inactiveCorners.length === 0
  );
}

function appendUniqueCorners(points: Point[], seen: Set<string>, corners: readonly Point[]): void {
  for (const pt of corners) {
    const key = pointToKey(pt);
    if (!seen.has(key)) {
      seen.add(key);
      points.push(pt);
    }
  }
}

function filterActiveAndSabotage(scannedSquares: readonly ScannedSquare[]): Point[] {
  const points: Point[] = [];
  const seen = new Set<string>();

  for (const sq of scannedSquares) {
    if (isSabotageSquare(sq)) appendUniqueCorners(points, seen, sq.emptyCorners);
  }
  for (const sq of scannedSquares) {
    if (isActiveSquare(sq)) appendUniqueCorners(points, seen, sq.emptyCorners);
  }
  return points;
}

export function findConstructionMoves(
  strategy: ConstructionStrategy,
  scannedSquares: readonly ScannedSquare[],
): readonly Point[] {
  if (strategy === 'simple-alignment') {
    return filterSimpleAlignment(scannedSquares);
  }
  if (strategy === 'small-adjacent') {
    return filterSmallAdjacent(scannedSquares);
  }
  if (strategy === 'active-and-sabotage') {
    return filterActiveAndSabotage(scannedSquares);
  }
  return [];
}
