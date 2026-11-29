import { computeStars } from '@fourandsquare/game-core';
import type { EconomyData, LevelRecord } from '../../economy/index.js';
import { calculateCoinsGain, calculateLevelStars, calculateXpGain } from '../../economy/index.js';
import { applyEconomyRegen } from './applyLevelRegen.js';
import type { ApplyLevelResultInput, ApplyLevelResultOutput } from './applyLevelResultTypes.js';

function buildVictoryEconomy(
  previousEconomy: EconomyData,
  levelKey: string,
  bestStars: number,
  rewards: { xpGained: number; coinsGained: number },
): EconomyData {
  const nextLevels: Record<string, LevelRecord> = {
    ...previousEconomy.completedLevels,
    [levelKey]: { stars: bestStars },
  };
  return {
    ...previousEconomy,
    xp: previousEconomy.xp + rewards.xpGained,
    coins: previousEconomy.coins + rewards.coinsGained,
    lives: previousEconomy.lives,
    lastLifeLostTimestamp: previousEconomy.lastLifeLostTimestamp,
    completedLevels: nextLevels,
    winStreak: (previousEconomy.winStreak ?? 0) + 1,
    arenaUnlockSeen: previousEconomy.arenaUnlockSeen ?? false,
  };
}

export function handleVictory(input: ApplyLevelResultInput): ApplyLevelResultOutput {
  const { attemptId, levelNumber, levelConfig, movesCount, previousEconomy } = input;
  const nowMs = input.nowMs ?? Date.now();
  const levelKey = String(levelNumber);
  const isFirstWin = !previousEconomy.completedLevels[levelKey];
  const starsEarned = computeStars({ isGameOver: true, isVictory: true }, levelConfig, {
    movesUsed: movesCount,
    playerSeconds: input.playerSeconds,
    margin: input.margin ?? input.playerSquares,
  });
  const bestStars = calculateLevelStars(
    previousEconomy.completedLevels[levelKey]?.stars,
    starsEarned,
  );
  const xpGained = calculateXpGain(levelNumber, isFirstWin);
  const coinsGained = calculateCoinsGain(isFirstWin);

  const candidate = buildVictoryEconomy(previousEconomy, levelKey, bestStars, {
    xpGained,
    coinsGained,
  });
  const nextEconomy = applyEconomyRegen(candidate, nowMs);

  return {
    attemptId,
    isDuplicate: false,
    isVictory: true,
    starsEarned,
    bestStars,
    isFirstWin,
    xpGained,
    coinsGained,
    lifeLost: false,
    nextEconomy,
  };
}
