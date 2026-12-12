import type { EconomyData } from '../../economy/index.js';
import { applyDefeatLifeLoss } from '../../economy/index.js';
import { applyEconomyRegen } from './applyLevelRegen.js';
import type { ApplyLevelResultInput, ApplyLevelResultOutput } from './applyLevelResultTypes.js';
import { resolveDefeatReason } from './resolveDefeatReason.js';
import { isLockPuzzleConfig } from './lockPuzzle.js';

function computeDefeatLives(
  regened: EconomyData,
  consumesLife: boolean,
  nowMs: number,
): { nextLives: number; nextLostTime: number | null; lifeLost: boolean } {
  if (!consumesLife) {
    return {
      nextLives: regened.lives,
      nextLostTime: regened.lastLifeLostTimestamp,
      lifeLost: false,
    };
  }
  const defeat = applyDefeatLifeLoss(
    regened.lives,
    'adventure',
    nowMs,
    regened.lastLifeLostTimestamp,
  );
  return {
    nextLives: defeat.lives,
    nextLostTime: defeat.lastLostTimestamp,
    lifeLost: defeat.lives < regened.lives,
  };
}

function resolveFinalDefeatReason(input: ApplyLevelResultInput) {
  const baseReason = resolveDefeatReason(input.surrender, input.endResult, input.defeatReason);
  return baseReason === 'opponentWon' && isLockPuzzleConfig(input.levelConfig)
    ? 'lockRequired'
    : baseReason;
}

export function handleDefeat(input: ApplyLevelResultInput): ApplyLevelResultOutput {
  const { attemptId, levelNumber, consumesLife, previousEconomy } = input;
  const nowMs = input.nowMs ?? Date.now();
  const levelKey = String(levelNumber);
  const reason = resolveFinalDefeatReason(input);
  const bestStars = previousEconomy.completedLevels[levelKey]?.stars ?? 0;
  const regened = applyEconomyRegen(previousEconomy, nowMs);

  const { nextLives, nextLostTime, lifeLost } = computeDefeatLives(regened, consumesLife, nowMs);

  const nextEconomy: EconomyData = {
    ...regened,
    lives: nextLives,
    lastLifeLostTimestamp: nextLostTime,
    winStreak: 0,
    arenaUnlockSeen: regened.arenaUnlockSeen ?? false,
  };

  return {
    attemptId,
    isDuplicate: false,
    isVictory: false,
    defeatReason: reason,
    starsEarned: 0,
    bestStars,
    isFirstWin: false,
    xpGained: 0,
    coinsGained: 0,
    lifeLost,
    nextEconomy,
  };
}
