import type { BonusId } from '@fourandsquare/game-core';
import type { EconomyData } from '../model/index.js';
import { grantBonus } from '../services/index.js';
import type { BonusStoreContext } from './bonusActions.js';
import { getEconomyStorage, toEconomyData } from './economyActions.js';

export async function executeCreditDailyReward(
  ctx: BonusStoreContext,
  coins: number,
  bonusId?: BonusId,
  bonusCount = 0,
): Promise<void> {
  const current = toEconomyData(ctx.get());
  const safeCoins = Math.max(0, Math.floor(coins));
  const nextCoins = current.coins + safeCoins;
  const nextInv =
    bonusId && bonusCount > 0
      ? grantBonus(current.bonusInventory, bonusId, bonusCount)
      : current.bonusInventory;
  const nextData: EconomyData = {
    ...current,
    coins: nextCoins,
    bonusInventory: nextInv,
  };
  ctx.set({ coins: nextCoins, bonusInventory: nextInv });
  await getEconomyStorage().save(nextData);
}
