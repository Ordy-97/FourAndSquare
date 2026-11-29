import type { Point } from '../../grid/index.js';
import { pointToKey } from '../../grid/index.js';
import type { ScannedSquare } from './squareScanner.js';

export interface DefenseThreat {
  readonly point: Point;
  readonly squareSize: number;
  readonly containsGold?: boolean;
}

export function findDefenseThreats(
  scannedSquares: readonly ScannedSquare[],
  sortByPerception: boolean,
  prioritizeGold = false,
): readonly Point[] {
  const threats: DefenseThreat[] = [];
  const seen = new Set<string>();

  for (const sq of scannedSquares) {
    if (
      sq.opponentCorners.length === 3 &&
      sq.emptyCorners.length === 1 &&
      sq.ownedCorners.length === 0 &&
      sq.inactiveCorners.length === 0
    ) {
      const target = sq.emptyCorners[0];
      if (target) {
        const key = pointToKey(target);
        if (!seen.has(key)) {
          seen.add(key);
          threats.push({ point: target, squareSize: sq.size, containsGold: sq.containsGold });
        }
      }
    }
  }

  threats.sort((a, b) => {
    if (prioritizeGold && Boolean(b.containsGold) !== Boolean(a.containsGold)) {
      return b.containsGold ? 1 : -1;
    }
    return sortByPerception ? a.squareSize - b.squareSize : 0;
  });

  return threats.map((t) => t.point);
}
