import type { LevelRecord } from '../model/index.js';

export function calculateLevelStars(currentStars: number | undefined, earnedStars: number): number {
  const boundedEarned = Math.max(0, Math.min(3, earnedStars));
  return Math.max(currentStars ?? 0, boundedEarned);
}

export function calculateTotalStars(completedLevels: Record<string, LevelRecord>): number {
  let total = 0;
  for (const record of Object.values(completedLevels)) {
    total += record.stars;
  }
  return total;
}
