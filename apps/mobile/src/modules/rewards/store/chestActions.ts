import { analyticsService } from '../../../services/analyticsService.js';
import { useEconomyStore } from '../../economy/index.js';
import { MINUTE_MS, type ChestSource, type TimedChestKind } from '../config/index.js';
import type { EarnChestResult, RewardsData, SpeedUpResult } from '../model/index.js';
import {
  advanceChestQueue,
  computeSpeedUpCost,
  enqueueChest,
  getRemainingMs,
  markChestAnnouncedInState,
  markChestReadyNow,
  reduceChestRemainingTime,
} from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';

export interface RewardsActionContext {
  readonly getData: () => RewardsData;
  readonly saveData: (next: RewardsData) => Promise<void>;
}

export { executeOpenChest } from './chestOpenAction.js';

export async function executeEarnChest(
  ctx: RewardsActionContext,
  input: { readonly kind: TimedChestKind; readonly source: ChestSource; readonly sourceId: string },
): Promise<EarnChestResult> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const { chests, result } = enqueueChest(current.chests, { ...input, nowMs });
  const convertedCoins =
    !result.earned && result.reason === 'full' ? (result.convertedToCoins ?? 0) : 0;
  if (result.earned || convertedCoins > 0) {
    await ctx.saveData({ ...current, chests });
  }
  if (result.earned) {
    analyticsService.track({
      eventName: 'reward_chest_earned',
      properties: { kind: input.kind, source: input.source },
    });
  } else if (convertedCoins > 0) {
    await useEconomyStore.getState().creditReward({
      coins: convertedCoins,
      source: `chest_converted:${input.source}:${input.sourceId}`,
    });
  }
  return result;
}

export async function executeSpeedUpWithCoins(
  ctx: RewardsActionContext,
  chestId: string,
): Promise<SpeedUpResult> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const advanced = advanceChestQueue(current.chests, nowMs);
  const target = advanced.slots.find((c) => c.id === chestId);
  if (!target) return { success: false, reason: 'not_found' };
  const remainingMs = getRemainingMs(target, nowMs);
  if (remainingMs <= 0) return { success: false, reason: 'already_ready' };
  const cost = computeSpeedUpCost(remainingMs);
  const eco = useEconomyStore.getState();
  if (eco.coins < cost) {
    return { success: false, reason: 'insufficient_coins', cost, missingCoins: cost - eco.coins };
  }
  const paid = await eco.purchaseItem({ cost });
  if (!paid) return { success: false, reason: 'insufficient_coins', cost };
  const nextSlots = advanced.slots.map((c) => (c.id === chestId ? markChestReadyNow(c, nowMs) : c));
  await ctx.saveData({ ...current, chests: { ...advanced, slots: nextSlots } });
  analyticsService.track({
    eventName: 'reward_chest_speedup',
    properties: {
      kind: target.kind,
      method: 'coins',
      minutesSaved: Math.ceil(remainingMs / MINUTE_MS),
    },
  });
  return { success: true, cost };
}

export async function executeReduceChestTime(
  ctx: RewardsActionContext,
  chestId: string,
  ms: number,
  method: 'video' | 'coins' = 'video',
): Promise<{ readonly reduced: boolean; readonly minutesSaved: number }> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const advanced = advanceChestQueue(current.chests, nowMs);
  const target = advanced.slots.find((c) => c.id === chestId);
  if (!target) return { reduced: false, minutesSaved: 0 };
  const updated = reduceChestRemainingTime(target, ms, nowMs);
  if (updated.msSaved <= 0) return { reduced: false, minutesSaved: 0 };
  const nextSlots = advanced.slots.map((c) => (c.id === chestId ? updated.chest : c));
  await ctx.saveData({
    ...current,
    chests: advanceChestQueue({ ...advanced, slots: nextSlots }, nowMs),
  });
  const minutesSaved = Math.ceil(updated.msSaved / MINUTE_MS);
  analyticsService.track({
    eventName: 'reward_chest_speedup',
    properties: { kind: target.kind, method, minutesSaved },
  });
  return { reduced: true, minutesSaved };
}

export async function executeMarkChestAnnounced(
  ctx: RewardsActionContext,
  chestId: string,
): Promise<void> {
  const current = ctx.getData();
  const nextChests = markChestAnnouncedInState(current.chests, chestId);
  if (nextChests === current.chests) return;
  await ctx.saveData({ ...current, chests: nextChests });
}
