import type { BonusId } from '@fourandsquare/game-core';
import { MAX_LIVES, REWARDS_CONFIG } from '../config/index.js';
import type { BonusInventory, EconomyData } from '../model/index.js';

export interface LevelRewardContext {
  readonly pacing?: string;
}

export interface ClaimAttemptInput {
  readonly attemptId: string;
  readonly level: LevelRewardContext;
  readonly stars: number;
  readonly isFirstClear: boolean;
}

export interface PurchaseItemInput {
  readonly cost: number;
  readonly bonusId?: BonusId;
  readonly count?: number;
  readonly livesGain?: number;
  readonly refillLives?: boolean;
}

export function computeLevelReward(
  level: LevelRewardContext,
  stars: number,
  isFirstClear: boolean,
): number {
  if (stars <= 0) return 0;
  const starKey = String(Math.min(3, Math.max(1, stars))) as '1' | '2' | '3';
  const baseCoins = REWARDS_CONFIG.victoryCoins[starKey] ?? 0;
  const multiplier = level.pacing ? (REWARDS_CONFIG.pacingMultipliers[level.pacing] ?? 1.0) : 1.0;
  const rawReward = baseCoins * multiplier;
  return isFirstClear ? Math.round(rawReward) : Math.floor(rawReward * REWARDS_CONFIG.replayRatio);
}

export function claimAttemptReward(
  state: EconomyData,
  input: ClaimAttemptInput,
): { state: EconomyData; rewardCoins: number; alreadyClaimed: boolean } {
  if (state.claimedAttemptIds.includes(input.attemptId)) {
    return { state, rewardCoins: 0, alreadyClaimed: true };
  }
  const rewardCoins = computeLevelReward(input.level, input.stars, input.isFirstClear);
  const nextState: EconomyData = {
    ...state,
    coins: state.coins + rewardCoins,
    claimedAttemptIds: [...state.claimedAttemptIds, input.attemptId],
  };
  return { state: nextState, rewardCoins, alreadyClaimed: false };
}

export function grantBonus(
  inventory: BonusInventory,
  bonusId: BonusId,
  count: number,
): BonusInventory {
  if (count <= 0) return inventory;
  const current = inventory[bonusId] ?? 0;
  return { ...inventory, [bonusId]: current + count };
}

export function consumeBonus(
  inventory: BonusInventory,
  bonusId: BonusId,
  count = 1,
): { success: boolean; inventory: BonusInventory } {
  if (count <= 0) return { success: true, inventory };
  const current = inventory[bonusId] ?? 0;
  if (current < count) return { success: false, inventory };
  return { success: true, inventory: { ...inventory, [bonusId]: current - count } };
}

function computePurchasedLives(
  currentLives: number | undefined,
  item: PurchaseItemInput,
): { valid: boolean; lives: number | undefined } {
  if (item.refillLives) {
    const isFull = currentLives !== undefined && currentLives >= MAX_LIVES;
    return isFull ? { valid: false, lives: currentLives } : { valid: true, lives: MAX_LIVES };
  }
  if (item.livesGain && item.livesGain > 0) {
    const isFull = currentLives !== undefined && currentLives >= MAX_LIVES;
    return isFull
      ? { valid: false, lives: currentLives }
      : { valid: true, lives: Math.min(MAX_LIVES, (currentLives ?? 0) + item.livesGain) };
  }
  return { valid: true, lives: currentLives };
}

export function purchase(
  wallet: { readonly coins: number; readonly lives?: number },
  inventory: BonusInventory,
  item: PurchaseItemInput,
): { success: boolean; coins: number; inventory: BonusInventory; lives?: number } {
  if (wallet.coins < item.cost || item.cost < 0) {
    return { success: false, coins: wallet.coins, inventory, lives: wallet.lives };
  }
  const livesResult = computePurchasedLives(wallet.lives, item);
  if (!livesResult.valid) {
    return { success: false, coins: wallet.coins, inventory, lives: wallet.lives };
  }
  const nextInventory =
    item.bonusId && item.count && item.count > 0
      ? grantBonus(inventory, item.bonusId, item.count)
      : inventory;
  return {
    success: true,
    coins: wallet.coins - item.cost,
    inventory: nextInventory,
    lives: livesResult.lives,
  };
}

export function claimChapterChest(
  state: EconomyData,
  chapterNumber: number,
  chapterStars: number,
): { state: EconomyData; success: boolean; rewardedCoins: number; rewardedBonus: BonusId | null } {
  if (state.claimedChests.includes(chapterNumber)) {
    return { state, success: false, rewardedCoins: 0, rewardedBonus: null };
  }
  if (chapterStars < REWARDS_CONFIG.chapterChest.requiredStars) {
    return { state, success: false, rewardedCoins: 0, rewardedBonus: null };
  }
  const bonusId = REWARDS_CONFIG.chapterChest.chapterBonuses[String(chapterNumber)] ?? null;
  const coinsReward = REWARDS_CONFIG.chapterChest.coins;
  const nextInv = bonusId ? grantBonus(state.bonusInventory, bonusId, 1) : state.bonusInventory;
  const nextState: EconomyData = {
    ...state,
    coins: state.coins + coinsReward,
    bonusInventory: nextInv,
    claimedChests: [...state.claimedChests, chapterNumber],
  };
  return { state: nextState, success: true, rewardedCoins: coinsReward, rewardedBonus: bonusId };
}
