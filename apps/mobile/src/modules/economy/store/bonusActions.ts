import type { BonusId } from '@fourandsquare/game-core';
import { MAX_LIVES } from '../config/index.js';
import type { EconomyData, EconomyState } from '../model/index.js';
import {
  claimAttemptReward,
  claimChapterChest,
  consumeBonus,
  creditGiftedBonuses,
  grantBonus,
  purchase,
  type ClaimAttemptInput,
  type PurchaseItemInput,
} from '../services/index.js';
import { getShopIntroStage, setShopIntroStage } from '../../../shared/tutorial/index.js';
import { notifyBonusConsumed } from './bonusConsumedBridge.js';
import { getEconomyStorage, toEconomyData } from './economyActions.js';

export interface BonusStoreContext {
  readonly get: () => EconomyState;
  readonly set: (partial: Partial<EconomyState>) => void;
}

export async function executeGrantBonus(
  ctx: BonusStoreContext,
  bonusId: BonusId,
  count: number,
): Promise<void> {
  const current = toEconomyData(ctx.get());
  const nextInv = grantBonus(current.bonusInventory, bonusId, count);
  const nextData: EconomyData = { ...current, bonusInventory: nextInv };
  ctx.set({ bonusInventory: nextInv });
  await getEconomyStorage().save(nextData);
}

export async function executeConsumeBonus(
  ctx: BonusStoreContext,
  bonusId: BonusId,
  count = 1,
): Promise<boolean> {
  const current = toEconomyData(ctx.get());
  const result = consumeBonus(current.bonusInventory, bonusId, count);
  if (!result.success) return false;
  const nextData: EconomyData = { ...current, bonusInventory: result.inventory };
  ctx.set({ bonusInventory: result.inventory });
  await getEconomyStorage().save(nextData);
  notifyBonusConsumed(bonusId, count);
  return true;
}

export async function executePurchaseItem(
  ctx: BonusStoreContext,
  item: PurchaseItemInput,
): Promise<boolean> {
  const current = toEconomyData(ctx.get());
  const result = purchase(
    { coins: current.coins, lives: current.lives },
    current.bonusInventory,
    item,
  );
  if (!result.success) return false;
  const nextLives = result.lives ?? current.lives;
  const lastLifeLostTimestamp = nextLives >= MAX_LIVES ? null : current.lastLifeLostTimestamp;
  const nextData: EconomyData = {
    ...current,
    coins: result.coins,
    bonusInventory: result.inventory,
    lives: nextLives,
    lastLifeLostTimestamp,
  };
  ctx.set({
    coins: result.coins,
    bonusInventory: result.inventory,
    lives: nextLives,
    lastLifeLostTimestamp,
  });
  await getEconomyStorage().save(nextData);
  return true;
}

export async function executeMarkShopUnlocked(ctx: BonusStoreContext): Promise<void> {
  const current = toEconomyData(ctx.get());
  if (getShopIntroStage() === 'none') {
    void setShopIntroStage('claim_free');
  }
  if (current.shopUnlocked) {
    ctx.set({ isShopUnlocked: true });
    return;
  }
  const nextData: EconomyData = { ...current, shopUnlocked: true };
  ctx.set({ shopUnlocked: true, isShopUnlocked: true });
  await getEconomyStorage().save(nextData);
}

export async function executeCreditGifted(
  ctx: BonusStoreContext,
  levelId: string,
  gifted: Partial<Record<BonusId, number>>,
): Promise<boolean> {
  const current = toEconomyData(ctx.get());
  const result = creditGiftedBonuses(current, levelId, gifted);
  if (!result.credited) return false;
  ctx.set({
    bonusInventory: result.state.bonusInventory,
    giftedLevelsCredited: result.state.giftedLevelsCredited,
  });
  await getEconomyStorage().save(result.state);
  return true;
}

export async function executeClaimChest(
  ctx: BonusStoreContext,
  chapterNumber: number,
  chapterStars: number,
): Promise<boolean> {
  const current = toEconomyData(ctx.get());
  const result = claimChapterChest(current, chapterNumber, chapterStars);
  if (!result.success) return false;
  ctx.set({
    coins: result.state.coins,
    bonusInventory: result.state.bonusInventory,
    claimedChests: result.state.claimedChests,
  });
  await getEconomyStorage().save(result.state);
  return true;
}

export async function executeClaimAttempt(
  ctx: BonusStoreContext,
  input: ClaimAttemptInput,
): Promise<{ rewardCoins: number; alreadyClaimed: boolean }> {
  const current = toEconomyData(ctx.get());
  const result = claimAttemptReward(current, input);
  if (result.alreadyClaimed) return { rewardCoins: 0, alreadyClaimed: true };
  ctx.set({ coins: result.state.coins, claimedAttemptIds: result.state.claimedAttemptIds });
  await getEconomyStorage().save(result.state);
  return { rewardCoins: result.rewardCoins, alreadyClaimed: false };
}
