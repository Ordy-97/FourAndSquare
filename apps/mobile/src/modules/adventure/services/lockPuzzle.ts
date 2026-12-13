import type { LevelConfig } from '@fourandsquare/game-core';

/** Levels like 35: several AI threats at once, solved by spending the gifted Lock then blocking. */
export function isLockPuzzleConfig(
  config: Pick<LevelConfig, 'victoryCondition' | 'totalPoint' | 'bonusPolicy'> | undefined,
): boolean {
  if (!config) return false;
  return (
    config.victoryCondition === 'noConcede' &&
    (config.totalPoint ?? 0) <= 0 &&
    (config.bonusPolicy?.gifted?.lock ?? 0) > 0
  );
}
