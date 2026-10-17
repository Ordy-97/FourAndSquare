import { INITIAL_LIVES, ONLINE_UNLOCK_XP } from '../config/index.js';
import type { EconomyData, LevelRecord } from '../model/index.js';
import {
  applyDefeatLifeLoss,
  calculateCoinsGain,
  calculateLevelStars,
  calculateRegeneratedLives,
  calculateTotalStars,
  calculateXpGain,
} from '../services/index.js';
import { getEconomyClock } from './economyClock.js';
import { getEconomyStorage } from './economyStorage.js';

export function computeRegen(
  data: EconomyData,
  nowMs: number,
): { data: EconomyData; changed: boolean } {
  const regen = calculateRegeneratedLives(data.lives, data.lastLifeLostTimestamp, nowMs);
  if (regen.lives === data.lives && regen.lastLostTimestamp === data.lastLifeLostTimestamp) {
    return { data, changed: false };
  }
  return {
    data: { ...data, lives: regen.lives, lastLifeLostTimestamp: regen.lastLostTimestamp },
    changed: true,
  };
}

export function buildVictoryState(
  state: EconomyData,
  levelNumber: number,
  starsEarned: number,
  now: number,
): { data: EconomyData; nextLevels: Record<string, LevelRecord> } {
  const levelKey = String(levelNumber);
  const isFirstWin = !state.completedLevels[levelKey];
  const prevStars = state.completedLevels[levelKey]?.stars;

  const xpGain = calculateXpGain(levelNumber, isFirstWin);
  const coinsGain = calculateCoinsGain(isFirstWin);
  const nextStars = calculateLevelStars(prevStars, starsEarned);
  const nextLevels: Record<string, LevelRecord> = {
    ...state.completedLevels,
    [levelKey]: { stars: nextStars },
  };

  const current: EconomyData = {
    xp: state.xp + xpGain,
    coins: state.coins + coinsGain,
    lives: state.lives,
    lastLifeLostTimestamp: state.lastLifeLostTimestamp,
    completedLevels: nextLevels,
  };
  const { data } = computeRegen(current, now);
  return { data, nextLevels };
}

export function buildDefeatData(state: EconomyData, gameMode: string, now: number): EconomyData {
  const { data: regened } = computeRegen(state, now);
  const defeat = applyDefeatLifeLoss(regened.lives, gameMode, now, regened.lastLifeLostTimestamp);
  return {
    ...regened,
    lives: defeat.lives,
    lastLifeLostTimestamp: defeat.lastLostTimestamp,
  };
}

export { INITIAL_LIVES, ONLINE_UNLOCK_XP, getEconomyClock, getEconomyStorage, calculateTotalStars };
