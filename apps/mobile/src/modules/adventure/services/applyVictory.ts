import {
  computeStars,
  computeStarSlots,
  countEarnedStarSlots,
  mergeStarSlots,
  type DetectedMotif,
  type StarSlotEarned,
} from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { EconomyData, LevelRecord } from '../../economy/index.js';
import {
  calculateCoinsGain,
  calculateLevelStars,
  calculateXpGain,
  resolveLifeRegenIntervalMs,
} from '../../economy/index.js';
import { applyEconomyRegen } from './applyLevelRegen.js';
import type { ApplyLevelResultInput, ApplyLevelResultOutput } from './applyLevelResultTypes.js';

function computeSlotStarsOutcome(
  input: ApplyLevelResultInput,
  detectedMotifs: readonly DetectedMotif[] | undefined,
  prevRecord: LevelRecord | undefined,
) {
  const prevStars = prevRecord?.stars ?? 0;
  const earnedSlots = computeStarSlots({ isGameOver: true, isVictory: true }, input.levelConfig, {
    movesUsed: input.movesCount,
    playerSeconds: input.playerSeconds,
    margin: input.margin ?? input.playerSquares,
    bonusUsed: input.bonusUsed,
    detectedMotifs,
  });
  const basePrev: StarSlotEarned = prevRecord?.slots ?? {
    win: prevStars >= 1,
    motif: prevStars >= 2,
    challenge: prevStars >= 3,
  };
  const mergedSlots = mergeStarSlots(basePrev, earnedSlots);
  const newlyEarnedSlots: StarSlotEarned = {
    win: earnedSlots.win && !basePrev.win,
    motif: earnedSlots.motif && !basePrev.motif,
    challenge: earnedSlots.challenge && !basePrev.challenge,
  };
  return {
    starsEarned: countEarnedStarSlots(earnedSlots),
    bestStars: Math.max(prevStars, countEarnedStarSlots(mergedSlots)),
    earnedSlots,
    mergedSlots,
    newlyEarnedSlots,
  };
}

function resolveVictoryStars(
  input: ApplyLevelResultInput,
  detectedMotifs: readonly DetectedMotif[] | undefined,
  prevRecord: LevelRecord | undefined,
) {
  if (isFeatureEnabled('motifs') && input.levelConfig.starSlots) {
    return computeSlotStarsOutcome(input, detectedMotifs, prevRecord);
  }
  const starsEarned = computeStars({ isGameOver: true, isVictory: true }, input.levelConfig, {
    movesUsed: input.movesCount,
    playerSeconds: input.playerSeconds,
    margin: input.margin ?? input.playerSquares,
    bonusUsed: input.bonusUsed,
  });
  return {
    starsEarned,
    bestStars: calculateLevelStars(prevRecord?.stars, starsEarned),
    earnedSlots: undefined,
    mergedSlots: prevRecord?.slots,
    newlyEarnedSlots: undefined,
  };
}

function buildVictoryEconomy(
  previousEconomy: EconomyData,
  levelKey: string,
  record: LevelRecord,
  rewards: { xpGained: number; coinsGained: number },
): EconomyData {
  const nextLevels: Record<string, LevelRecord> = {
    ...previousEconomy.completedLevels,
    [levelKey]: record,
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

export function handleVictory(
  input: ApplyLevelResultInput,
  detectedMotifs?: readonly DetectedMotif[],
): ApplyLevelResultOutput {
  const { attemptId, levelNumber, previousEconomy } = input;
  const nowMs = input.nowMs ?? Date.now();
  const levelKey = String(levelNumber);
  const prevRecord = previousEconomy.completedLevels[levelKey];
  const isFirstWin = !prevRecord;
  const starCalc = resolveVictoryStars(input, detectedMotifs, prevRecord);
  const xpGained = calculateXpGain(levelNumber, isFirstWin);
  const coinsGained = calculateCoinsGain(isFirstWin);
  const nextRecord: LevelRecord = starCalc.mergedSlots
    ? { stars: starCalc.bestStars, slots: starCalc.mergedSlots }
    : { stars: starCalc.bestStars };
  const candidate = buildVictoryEconomy(previousEconomy, levelKey, nextRecord, {
    xpGained,
    coinsGained,
  });
  const preIntervalMs = resolveLifeRegenIntervalMs(previousEconomy.completedLevels);
  const nextEconomy = applyEconomyRegen(candidate, nowMs, preIntervalMs);

  return {
    attemptId,
    isDuplicate: false,
    isVictory: true,
    starsEarned: starCalc.starsEarned,
    bestStars: starCalc.bestStars,
    isFirstWin,
    xpGained,
    coinsGained,
    lifeLost: false,
    nextEconomy,
    detectedMotifs,
    earnedSlots: starCalc.earnedSlots,
    mergedSlots: starCalc.mergedSlots,
    newlyEarnedSlots: starCalc.newlyEarnedSlots,
  };
}
