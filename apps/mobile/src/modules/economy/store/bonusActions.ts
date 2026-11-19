import type { BonusId } from '@fourandsquare/game-core';
import type { EconomyData, EconomyState } from '../model/index.js';
import {
  claimAttemptReward,
  claimChapterChest,
  consumeBonus,
  creditGiftedBonuses,
  grantBonus,
  purchase,
  type ClaimAttemptInput,
} from '../services/index.js';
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
  return true;
}

export async function executePurchaseItem(
  ctx: BonusStoreContext,
  item: { readonly cost: number; readonly bonusId?: BonusId; readonly count?: number },
): Promise<boolean> {
  const current = toEconomyData(ctx.get());
  const result = purchase({ coins: current.coins }, current.bonusInventory, item);
  if (!result.success) return false;
  const nextData: EconomyData = {
    ...current,
    coins: result.coins,
    bonusInventory: result.inventory,
  };
  ctx.set({ coins: result.coins, bonusInventory: result.inventory });
  await getEconomyStorage().save(nextData);
  return true;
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
