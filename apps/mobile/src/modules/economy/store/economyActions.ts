import { INITIAL_LIVES, ONLINE_UNLOCK_LEVEL, ONLINE_UNLOCK_XP } from '../config/index.js';
import {
  defaultAdRewardsClaimed,
  defaultBonusInventory,
  type AdRewardsClaimed,
  type BonusInventory,
  type EconomyData,
  type LevelRecord,
} from '../model/index.js';
import {
  applyDefeatLifeLoss,
  calculateCoinsGain,
  calculateTotalStars,
  calculateXpGain,
  resolveNextLevelRecord,
  type VictoryOutcomeInput,
} from '../services/index.js';
import { getEconomyClock } from './economyClock.js';
import { getEconomyStorage } from './economyStorage.js';
import { computeRegen, resolveLifeRegenIntervalMs } from './lifeRegenHelper.js';

function cloneAdRewardsClaimed(raw?: AdRewardsClaimed): AdRewardsClaimed {
  return {
    defeatLifeRefundIds: Array.from(
      raw?.defeatLifeRefundIds ?? defaultAdRewardsClaimed.defeatLifeRefundIds,
    ),
    doubledVictoryIds: Array.from(
      raw?.doubledVictoryIds ?? defaultAdRewardsClaimed.doubledVictoryIds,
    ),
    doubledChestChapters: Array.from(
      raw?.doubledChestChapters ?? defaultAdRewardsClaimed.doubledChestChapters,
    ),
  };
}

export function buildVictoryState(
  state: EconomyData,
  levelNumber: number,
  outcome: VictoryOutcomeInput,
  now: number,
): { data: EconomyData; nextLevels: Record<string, LevelRecord> } {
  const levelKey = String(levelNumber);
  const isFirstWin = !state.completedLevels[levelKey];
  const xpGain = calculateXpGain(levelNumber, isFirstWin);
  const coinsGain = calculateCoinsGain(isFirstWin);
  const nextLevels: Record<string, LevelRecord> = {
    ...state.completedLevels,
    [levelKey]: resolveNextLevelRecord(state.completedLevels[levelKey], outcome),
  };
  const current: EconomyData = {
    ...state,
    xp: state.xp + xpGain,
    coins: state.coins + coinsGain,
    completedLevels: nextLevels,
    winStreak: (state.winStreak ?? 0) + 1,
    arenaUnlockSeen: state.arenaUnlockSeen ?? false,
    bonusInventory: state.bonusInventory ?? { ...defaultBonusInventory },
    giftedLevelsCredited: state.giftedLevelsCredited ?? [],
    claimedAttemptIds: state.claimedAttemptIds ?? [],
    claimedChests: state.claimedChests ?? [],
    shopUnlocked: state.shopUnlocked ?? false,
    adRewardsClaimed: cloneAdRewardsClaimed(state.adRewardsClaimed),
  };
  // Use the pre-victory interval so a life already due before unlocking Ch. 1 is not lost.
  const { data } = computeRegen(current, now, resolveLifeRegenIntervalMs(state.completedLevels));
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
    adRewardsClaimed: cloneAdRewardsClaimed(state.adRewardsClaimed),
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
    readonly adRewardsClaimed?: AdRewardsClaimed;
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
    adRewardsClaimed: cloneAdRewardsClaimed(state.adRewardsClaimed),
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
  computeRegen,
  resolveLifeRegenIntervalMs,
  getEconomyClock,
  getEconomyStorage,
  calculateTotalStars,
};
