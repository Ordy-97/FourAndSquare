import type { LevelConfig } from '../config/index.js';
import {
  STAR_RATING_ONE,
  STAR_RATING_THREE,
  STAR_RATING_TWO,
  STAR_RATING_ZERO,
} from '../config/index.js';
import type { GameEndResult } from '../endgame/index.js';

function computeSquaresStars(config: LevelConfig, squares: number): number {
  if (config.coup3 > 0 && squares >= config.coup3) return STAR_RATING_THREE;
  if (config.coup2 > 0 && squares >= config.coup2) return STAR_RATING_TWO;
  return STAR_RATING_ONE;
}

function computeMovesStars(config: LevelConfig, movesUsed: number): number {
  if (config.coup3 > 0 && movesUsed <= config.coup3) return STAR_RATING_THREE;
  if (config.coup2 > 0 && movesUsed <= config.coup2) return STAR_RATING_TWO;
  return STAR_RATING_ONE;
}

export function computeStars(
  result: GameEndResult,
  config: LevelConfig,
  movesUsed: number,
  playerSquares?: number,
): number {
  if (!result.isVictory) return STAR_RATING_ZERO;
  if (config.victoryCondition === 'maxSquares' && config.coup3 > config.coup2) {
    return computeSquaresStars(config, playerSquares ?? 0);
  }
  return computeMovesStars(config, movesUsed);
}
