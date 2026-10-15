import type { LevelConfig } from '../config/index.js';
import {
  STAR_RATING_ONE,
  STAR_RATING_THREE,
  STAR_RATING_TWO,
  STAR_RATING_ZERO,
} from '../config/index.js';
import type { GameEndResult } from '../endgame/index.js';

export function computeStars(
  result: GameEndResult,
  config: LevelConfig,
  movesUsed: number,
): number {
  if (!result.isVictory) {
    return STAR_RATING_ZERO;
  }
  if (config.coup3 > 0 && movesUsed <= config.coup3) {
    return STAR_RATING_THREE;
  }
  if (config.coup2 > 0 && movesUsed <= config.coup2) {
    return STAR_RATING_TWO;
  }
  return STAR_RATING_ONE;
}
