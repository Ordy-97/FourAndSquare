import { analyticsService } from '../../../services/analyticsService.js';
import { getOrCreateDeviceId } from '../../../shared/device/index.js';
import { BONUS_IDS } from '@fourandsquare/game-core';
import { useEconomyStore } from '../../economy/index.js';
import type { QuestId } from '../config/index.js';
import type { EarnChestResult, QuestAvailabilityContext, QuestEvent } from '../model/index.js';
import {
  applyQuestEvent,
  ensureQuestsForDay,
  getDayKey,
  markQuestClaimed,
} from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { executeEarnChest, type RewardsActionContext } from './chestActions.js';

export function resolveCurrentQuestAvailability(): QuestAvailabilityContext {
  const eco = useEconomyStore.getState();
  const hasBonusInBag = BONUS_IDS.some((id) => (eco.bonusInventory[id] ?? 0) > 0);
  return {
    dailyAccessible: true,
    onlineUnlocked: eco.isArenaUnlocked,
    hasBonusInBag,
  };
}

export async function executeEnsureQuestsToday(
  ctx: RewardsActionContext,
  availabilityOverride?: QuestAvailabilityContext,
): Promise<void> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const nextQuests = ensureQuestsForDay(current.quests, {
    nowMs,
    installationId: getOrCreateDeviceId(),
    availability: availabilityOverride ?? resolveCurrentQuestAvailability(),
  });
  if (nextQuests === current.quests) return;
  await ctx.saveData({ ...current, quests: nextQuests, lastSeenDayKey: getDayKey(nowMs) });
}

export async function executeRecordQuestEvent(
  ctx: RewardsActionContext,
  event: QuestEvent,
): Promise<readonly QuestId[]> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const prepared = ensureQuestsForDay(current.quests, {
    nowMs,
    installationId: getOrCreateDeviceId(),
    availability: resolveCurrentQuestAvailability(),
  });
  const outcome = applyQuestEvent(prepared, event);
  if (!outcome.changed && prepared === current.quests) {
    return [];
  }
  await ctx.saveData({ ...current, quests: outcome.quests, lastSeenDayKey: getDayKey(nowMs) });
  return outcome.newlyCompletedIds;
}

export async function executeClaimQuest(
  ctx: RewardsActionContext,
  questId: QuestId,
): Promise<{
  readonly claimed: boolean;
  readonly coinsAdded: number;
  readonly chestResult: EarnChestResult | null;
}> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const dayKey = current.quests.dayKey ?? getDayKey(nowMs);
  const result = markQuestClaimed(current.quests, questId);
  if (result.coins <= 0) {
    return { claimed: false, coinsAdded: 0, chestResult: null };
  }
  await ctx.saveData({ ...current, quests: result.quests });
  await useEconomyStore.getState().creditReward({
    coins: result.coins,
    source: `quest:${questId}:${dayKey}`,
  });
  analyticsService.track({
    eventName: 'reward_quest_claimed',
    properties: { questId, coins: result.coins },
  });

  let chestResult: EarnChestResult | null = null;
  if (result.shouldAwardDailyChest) {
    chestResult = await executeEarnChest(ctx, {
      kind: 'argent',
      source: 'quests',
      sourceId: `quests:${dayKey}`,
    });
    analyticsService.track({
      eventName: 'reward_quests_completed',
      properties: { dayKey, earned: chestResult.earned },
    });
  }
  return { claimed: true, coinsAdded: result.coins, chestResult };
}
