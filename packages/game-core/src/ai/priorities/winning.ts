import type { Point } from '../../grid/index.js';
import { pointToKey } from '../../grid/index.js';
import type { ScannedSquare } from './squareScanner.js';

export function findWinningMoves(scannedSquares: readonly ScannedSquare[]): readonly Point[] {
  const seen = new Set<string>();
  const winning: Point[] = [];

  for (const sq of scannedSquares) {
    if (
      sq.ownedCorners.length === 3 &&
      sq.emptyCorners.length === 1 &&
      sq.opponentCorners.length === 0 &&
      sq.inactiveCorners.length === 0
    ) {
      const target = sq.emptyCorners[0];
      if (target) {
        const key = pointToKey(target);
        if (!seen.has(key)) {
          seen.add(key);
          winning.push(target);
        }
      }
    }
  }

  return winning;
}
