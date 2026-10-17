import { XP_PER_LEVEL_FACTOR } from '../config/index.js';

export function calculateXpGain(levelNumber: number, isFirstWin: boolean): number {
  if (!isFirstWin || levelNumber <= 0) return 0;
  return levelNumber * XP_PER_LEVEL_FACTOR;
}
