import type { AiProfile } from './types.js';
import type { Point } from '../grid/index.js';
import { pointsEqual } from '../grid/index.js';

export function shouldAiPrioritizeGold(profile: AiProfile): boolean {
  return (
    profile.id === 'easy' ||
    profile.id === 'easy-moyen' ||
    profile.id === 'moyen' ||
    profile.id === 'moyen-hard' ||
    profile.id === 'hard'
  );
}

export function pickGoldCandidate(
  candidates: readonly Point[],
  goldDots: readonly Point[],
): Point | null {
  if (candidates.length === 0 || goldDots.length === 0) return null;
  return candidates.find((c) => goldDots.some((g) => pointsEqual(g, c))) ?? null;
}
