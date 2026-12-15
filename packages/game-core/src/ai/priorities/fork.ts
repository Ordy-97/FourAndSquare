import type { Point } from '../../grid/index.js';
import { pointToKey } from '../../grid/index.js';
import type { ScannedSquare } from './squareScanner.js';

export function findForkMoves(
  scannedSquares: readonly ScannedSquare[],
  smallSquaresOnly: boolean,
): readonly Point[] {
  const minSize = scannedSquares.reduce((m, sq) => Math.min(m, sq.size), Infinity);
  const potentialSquares = scannedSquares.filter(
    (sq) =>
      (!smallSquaresOnly || sq.size === minSize) &&
      sq.ownedCorners.length === 2 &&
      sq.emptyCorners.length === 2 &&
      sq.opponentCorners.length === 0 &&
      sq.inactiveCorners.length === 0,
  );

  const candidateCounts = new Map<string, { point: Point; count: number }>();

  for (const sq of potentialSquares) {
    for (const pt of sq.emptyCorners) {
      const key = pointToKey(pt);
      const existing = candidateCounts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        candidateCounts.set(key, { point: pt, count: 1 });
      }
    }
  }

  const forks: Point[] = [];
  for (const entry of candidateCounts.values()) {
    if (entry.count >= 2) {
      forks.push(entry.point);
    }
  }

  return forks;
}
