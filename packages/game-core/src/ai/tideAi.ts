import type { AiProfile } from './types.js';
import type { Point } from '../grid/index.js';
import { pointsEqual } from '../grid/index.js';
import type { ScannedSquare } from './priorities/index.js';

export function shouldAiPrioritizeTide(profile: AiProfile): boolean {
  return (
    profile.id === 'easy-moyen' ||
    profile.id === 'moyen' ||
    profile.id === 'moyen-hard' ||
    profile.id === 'hard'
  );
}

export function isSquareTouchingCrown(
  corners: readonly Point[],
  crownDots: readonly Point[],
): boolean {
  if (crownDots.length === 0) return false;
  return corners.some((c) => crownDots.some((w) => pointsEqual(w, c)));
}

export function findTideUrgentWinningMoves(
  scanned: readonly ScannedSquare[],
  warningDots: readonly Point[],
): readonly Point[] {
  if (warningDots.length === 0) return [];
  const urgent: Point[] = [];
  for (const sq of scanned) {
    if (
      sq.ownedCorners.length === 3 &&
      sq.emptyCorners.length === 1 &&
      sq.opponentCorners.length === 0 &&
      sq.inactiveCorners.length === 0 &&
      isSquareTouchingCrown(sq.corners, warningDots)
    ) {
      const target = sq.emptyCorners[0];
      if (target) urgent.push(target);
    }
  }
  return urgent;
}

export function pickTideCandidate(
  candidates: readonly Point[],
  urgentMoves: readonly Point[],
): Point | null {
  if (candidates.length === 0 || urgentMoves.length === 0) return null;
  return candidates.find((c) => urgentMoves.some((u) => pointsEqual(u, c))) ?? null;
}
