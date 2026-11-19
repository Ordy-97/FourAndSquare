import type { Point } from '../../grid/index.js';
import { pointToKey } from '../../grid/index.js';
import type { ScannedSquare } from './squareScanner.js';

function isCompletableSquare(sq: ScannedSquare): boolean {
  return (
    sq.ownedCorners.length === 3 &&
    sq.emptyCorners.length === 1 &&
    sq.opponentCorners.length === 0 &&
    sq.inactiveCorners.length === 0
  );
}

export function findWinningMoves(
  scannedSquares: readonly ScannedSquare[],
  prioritizeGold = false,
): readonly Point[] {
  const seen = new Set<string>();
  const goldWinning: Point[] = [];
  const normalWinning: Point[] = [];

  for (const sq of scannedSquares) {
    if (isCompletableSquare(sq)) {
      const target = sq.emptyCorners[0];
      if (target) {
        const key = pointToKey(target);
        if (!seen.has(key)) {
          seen.add(key);
          if (prioritizeGold && sq.containsGold) {
            goldWinning.push(target);
          } else {
            normalWinning.push(target);
          }
        }
      }
    }
  }

  return Object.freeze([...goldWinning, ...normalWinning]);
}
