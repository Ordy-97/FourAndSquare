import { hasClaimedAttempt, recordClaimedAttempt } from '../../../shared/storage/index.js';
import { MAX_LIVES, REWARDS_CONFIG } from '../config/index.js';
import type { EconomyData } from '../model/index.js';
import { computeLevelReward, type LevelRewardContext } from './rewardService.js';

export interface VictoryRewardContext {
  readonly level: LevelRewardContext;
  readonly stars: number;
  readonly isFirstClear: boolean;
  readonly coinsEarned?: number;
}

export interface GrantAdLifeResult {
  readonly state: EconomyData;
  readonly granted: boolean;
  readonly livesAdded: number;
}

export interface RefundDefeatLifeResult {
  readonly state: EconomyData;
  readonly refunded: boolean;
  readonly alreadyClaimed: boolean;
  readonly livesAdded: number;
}

export interface DoubleVictoryCoinsResult {
  readonly state: EconomyData;
  readonly coinsAdded: number;
  readonly alreadyClaimed: boolean;
}

export interface DoubleChestCoinsResult {
  readonly state: EconomyData;
  readonly coinsAdded: number;
  readonly alreadyClaimed: boolean;
}

export function grantAdLife(state: EconomyData): GrantAdLifeResult {
  if (state.lives >= MAX_LIVES) {
    const normalized =
      state.lives === MAX_LIVES && state.lastLifeLostTimestamp === null
        ? state
        : { ...state, lives: MAX_LIVES, lastLifeLostTimestamp: null };
    return { state: normalized, granted: false, livesAdded: 0 };
  }

  const nextLives = Math.min(MAX_LIVES, state.lives + 1);
  const lastLifeLostTimestamp = nextLives >= MAX_LIVES ? null : state.lastLifeLostTimestamp;
  return {
    state: { ...state, lives: nextLives, lastLifeLostTimestamp },
    granted: true,
    livesAdded: 1,
  };
}

export function refundDefeatLife(state: EconomyData, resultId: string): RefundDefeatLifeResult {
  const id = resultId.trim();
  if (!id) {
    return { state, refunded: false, alreadyClaimed: false, livesAdded: 0 };
  }
  if (hasClaimedAttempt(state.adRewardsClaimed.defeatLifeRefundIds, id)) {
    return { state, refunded: false, alreadyClaimed: true, livesAdded: 0 };
  }

  const lifeRes = grantAdLife(state);
  if (!lifeRes.granted) {
    return { state: lifeRes.state, refunded: false, alreadyClaimed: false, livesAdded: 0 };
  }

  const defeatLifeRefundIds = recordClaimedAttempt(state.adRewardsClaimed.defeatLifeRefundIds, id);
  return {
    state: {
      ...lifeRes.state,
      adRewardsClaimed: { ...lifeRes.state.adRewardsClaimed, defeatLifeRefundIds },
    },
    refunded: true,
    alreadyClaimed: false,
    livesAdded: lifeRes.livesAdded,
  };
}

export function doubleVictoryCoins(
  state: EconomyData,
  resultId: string,
  victory: VictoryRewardContext,
): DoubleVictoryCoinsResult {
  const id = resultId.trim();
  if (!id) {
    return { state, coinsAdded: 0, alreadyClaimed: false };
  }
  if (hasClaimedAttempt(state.adRewardsClaimed.doubledVictoryIds, id)) {
    return { state, coinsAdded: 0, alreadyClaimed: true };
  }

  const coinsAdded =
    victory.coinsEarned !== undefined
      ? Math.max(0, Math.floor(victory.coinsEarned))
      : computeLevelReward(victory.level, victory.stars, victory.isFirstClear);
  if (coinsAdded <= 0) {
    return { state, coinsAdded: 0, alreadyClaimed: false };
  }

  const doubledVictoryIds = recordClaimedAttempt(state.adRewardsClaimed.doubledVictoryIds, id);
  return {
    state: {
      ...state,
      coins: state.coins + coinsAdded,
      adRewardsClaimed: { ...state.adRewardsClaimed, doubledVictoryIds },
    },
    coinsAdded,
    alreadyClaimed: false,
  };
}

export function doubleChestCoins(
  state: EconomyData,
  chapterNumber: number,
): DoubleChestCoinsResult {
  if (!Number.isInteger(chapterNumber) || chapterNumber <= 0) {
    return { state, coinsAdded: 0, alreadyClaimed: false };
  }
  if (state.adRewardsClaimed.doubledChestChapters.includes(chapterNumber)) {
    return { state, coinsAdded: 0, alreadyClaimed: true };
  }

  const coinsAdded = REWARDS_CONFIG.chapterChest.coins;
  return {
    state: {
      ...state,
      coins: state.coins + coinsAdded,
      adRewardsClaimed: {
        ...state.adRewardsClaimed,
        doubledChestChapters: [...state.adRewardsClaimed.doubledChestChapters, chapterNumber],
      },
    },
    coinsAdded,
    alreadyClaimed: false,
  };
}
