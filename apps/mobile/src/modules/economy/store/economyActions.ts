import { INITIAL_LIVES, ONLINE_UNLOCK_LEVEL, ONLINE_UNLOCK_XP } from '../config/index.js';
import {
  defaultBonusInventory,
  type BonusInventory,
  type EconomyData,
  type LevelRecord,
} from '../model/index.js';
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
    winStreak: (state.winStreak ?? 0) + 1,
    arenaUnlockSeen: state.arenaUnlockSeen ?? false,
    bonusInventory: state.bonusInventory ?? { ...defaultBonusInventory },
    giftedLevelsCredited: state.giftedLevelsCredited ?? [],
    claimedAttemptIds: state.claimedAttemptIds ?? [],
    claimedChests: state.claimedChests ?? [],
    shopUnlocked: state.shopUnlocked ?? false,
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
    winStreak: 0,
    arenaUnlockSeen: state.arenaUnlockSeen ?? false,
    bonusInventory: state.bonusInventory ?? { ...defaultBonusInventory },
    giftedLevelsCredited: state.giftedLevelsCredited ?? [],
    claimedAttemptIds: state.claimedAttemptIds ?? [],
    claimedChests: state.claimedChests ?? [],
    shopUnlocked: state.shopUnlocked ?? false,
  };
}

export function toEconomyData(
  state: {
    readonly xp: number;
    readonly coins: number;
    readonly lives: number;
    readonly lastLifeLostTimestamp: number | null;
    readonly completedLevels: Record<string, LevelRecord>;
    readonly winStreak?: number;
    readonly arenaUnlockSeen?: boolean;
    readonly bonusInventory?: BonusInventory;
    readonly giftedLevelsCredited?: readonly string[];
    readonly claimedAttemptIds?: readonly string[];
    readonly claimedChests?: readonly number[];
    readonly shopUnlocked?: boolean;
  },
  overrides?: Partial<EconomyData>,
): EconomyData {
  return {
    xp: state.xp,
    coins: state.coins,
    lives: state.lives,
    lastLifeLostTimestamp: state.lastLifeLostTimestamp,
    completedLevels: state.completedLevels,
    winStreak: state.winStreak ?? 0,
    arenaUnlockSeen: state.arenaUnlockSeen ?? false,
    bonusInventory: state.bonusInventory ?? { ...defaultBonusInventory },
    giftedLevelsCredited: Array.from(state.giftedLevelsCredited ?? []),
    claimedAttemptIds: Array.from(state.claimedAttemptIds ?? []),
    claimedChests: Array.from(state.claimedChests ?? []),
    shopUnlocked: state.shopUnlocked ?? false,
    ...overrides,
  };
}

export function computeIsArenaUnlocked(
  xp: number,
  completedLevels?: Record<string, unknown>,
): boolean {
  return xp >= ONLINE_UNLOCK_XP || Boolean(completedLevels?.[String(ONLINE_UNLOCK_LEVEL)]);
}

export function buildDevToggleEconomy(current: EconomyData): EconomyData {
  const isUnlocked = computeIsArenaUnlocked(current.xp, current.completedLevels);
  if (isUnlocked) {
    const nextLevels = { ...current.completedLevels };
    delete nextLevels[String(ONLINE_UNLOCK_LEVEL)];
    return { ...current, xp: 0, completedLevels: nextLevels };
  }
  const nextLevels = {
    ...current.completedLevels,
    [String(ONLINE_UNLOCK_LEVEL)]: { stars: 3 },
  };
  return {
    ...current,
    xp: Math.max(current.xp, ONLINE_UNLOCK_XP),
    completedLevels: nextLevels,
  };
}

export {
  INITIAL_LIVES,
  ONLINE_UNLOCK_LEVEL,
  ONLINE_UNLOCK_XP,
  getEconomyClock,
  getEconomyStorage,
  calculateTotalStars,
};
