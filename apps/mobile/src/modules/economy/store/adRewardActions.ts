import type { EconomyState } from '../model/index.js';
import {
  doubleChestCoins,
  doubleVictoryCoins,
  grantAdLife,
  refundDefeatLife,
  type VictoryRewardContext,
} from '../services/index.js';
import { getEconomyClock, getEconomyStorage, toEconomyData } from './economyActions.js';
import { computeRegen } from './lifeRegenHelper.js';

export interface AdRewardStoreContext {
  readonly get: () => EconomyState;
  readonly set: (partial: Partial<EconomyState>) => void;
}

export async function executeGrantAdLife(
  ctx: AdRewardStoreContext,
  nowMs?: number,
): Promise<{ readonly granted: boolean; readonly livesAdded: number }> {
  const now = nowMs ?? getEconomyClock().now();
  const { data: regened, changed: regenChanged } = computeRegen(toEconomyData(ctx.get()), now);
  const res = grantAdLife(regened);
  if (res.granted || regenChanged || res.state !== regened) {
    ctx.set({ lives: res.state.lives, lastLifeLostTimestamp: res.state.lastLifeLostTimestamp });
    await getEconomyStorage().save(res.state);
  }
  return { granted: res.granted, livesAdded: res.livesAdded };
}

export async function executeRefundDefeatLife(
  ctx: AdRewardStoreContext,
  resultId: string,
  nowMs?: number,
): Promise<{
  readonly refunded: boolean;
  readonly alreadyClaimed: boolean;
  readonly livesAdded: number;
}> {
  const now = nowMs ?? getEconomyClock().now();
  const { data: regened, changed: regenChanged } = computeRegen(toEconomyData(ctx.get()), now);
  const res = refundDefeatLife(regened, resultId);
  if (res.refunded || regenChanged || res.state !== regened) {
    ctx.set({
      lives: res.state.lives,
      lastLifeLostTimestamp: res.state.lastLifeLostTimestamp,
      adRewardsClaimed: res.state.adRewardsClaimed,
    });
    await getEconomyStorage().save(res.state);
  }
  return {
    refunded: res.refunded,
    alreadyClaimed: res.alreadyClaimed,
    livesAdded: res.livesAdded,
  };
}

export async function executeDoubleVictoryCoins(
  ctx: AdRewardStoreContext,
  resultId: string,
  victory: VictoryRewardContext,
): Promise<{ readonly coinsAdded: number; readonly alreadyClaimed: boolean }> {
  const current = toEconomyData(ctx.get());
  const res = doubleVictoryCoins(current, resultId, victory);
  if (res.coinsAdded > 0) {
    ctx.set({ coins: res.state.coins, adRewardsClaimed: res.state.adRewardsClaimed });
    await getEconomyStorage().save(res.state);
  }
  return { coinsAdded: res.coinsAdded, alreadyClaimed: res.alreadyClaimed };
}

export async function executeDoubleChestCoins(
  ctx: AdRewardStoreContext,
  chapterNumber: number,
): Promise<{ readonly coinsAdded: number; readonly alreadyClaimed: boolean }> {
  const current = toEconomyData(ctx.get());
  const res = doubleChestCoins(current, chapterNumber);
  if (res.coinsAdded > 0) {
    ctx.set({ coins: res.state.coins, adRewardsClaimed: res.state.adRewardsClaimed });
    await getEconomyStorage().save(res.state);
  }
  return { coinsAdded: res.coinsAdded, alreadyClaimed: res.alreadyClaimed };
}
