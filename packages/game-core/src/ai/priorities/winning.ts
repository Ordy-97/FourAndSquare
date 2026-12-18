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

interface ScoredWinCandidate {
  readonly point: Point;
  readonly points: number;
  readonly containsGold: boolean;
}

function shouldReplaceCandidate(
  prev: ScoredWinCandidate | undefined,
  pts: number,
  hasGold: boolean,
  prioritizeGold: boolean,
): boolean {
  if (!prev || pts > prev.points) return true;
  return prioritizeGold && hasGold && !prev.containsGold;
}

function recordWinningCandidate(
  sq: ScannedSquare,
  bestByKey: Map<string, ScoredWinCandidate>,
  prioritizeGold: boolean,
): void {
  if (!isCompletableSquare(sq)) return;
  const target = sq.emptyCorners[0];
  if (!target) return;
  const key = pointToKey(target);
  const pts = (sq.points ?? 1) * (sq.containsGold ? 2 : 1);
  const hasGold = Boolean(sq.containsGold);
  const prev = bestByKey.get(key);
  if (!shouldReplaceCandidate(prev, pts, hasGold, prioritizeGold)) return;
  bestByKey.set(key, {
    point: target,
    points: pts,
    containsGold: hasGold || Boolean(prev?.containsGold),
  });
}

export function findWinningMoves(
  scannedSquares: readonly ScannedSquare[],
  prioritizeGold = false,
): readonly Point[] {
  const bestByKey = new Map<string, ScoredWinCandidate>();
  for (const sq of scannedSquares) recordWinningCandidate(sq, bestByKey, prioritizeGold);

  const ordered = [...bestByKey.values()].sort((a, b) => {
    if (prioritizeGold && b.containsGold !== a.containsGold) return b.containsGold ? 1 : -1;
    return b.points - a.points;
  });
  return Object.freeze(ordered.map((c) => c.point));
}
