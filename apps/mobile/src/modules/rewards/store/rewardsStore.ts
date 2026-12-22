import { create } from 'zustand';
import { getOrCreateDeviceId } from '../../../shared/device/index.js';
import type { ChestSource, QuestId, TimedChestKind } from '../config/index.js';
import {
  DEFAULT_REWARDS_DATA,
  type DailyGiftClaimResult,
  type EarnChestResult,
  type OpenedChestResult,
  type QuestAvailabilityContext,
  type QuestEvent,
  type RewardsData,
  type SpeedUpResult,
} from '../model/index.js';
import { advanceChestQueue, ensureQuestsForDay, getDayKey } from '../services/index.js';
import { getRewardsClock, getRewardsStorage } from '../storage/index.js';
import {
  executeEarnChest,
  executeMarkChestAnnounced,
  executeOpenChest,
  executeReduceChestTime,
  executeSpeedUpWithCoins,
  type RewardsActionContext,
} from './chestActions.js';
import { executeClaimDailyGift } from './dailyGiftAction.js';
import {
  executeClaimQuest,
  executeEnsureQuestsToday,
  executeRecordQuestEvent,
  resolveCurrentQuestAvailability,
} from './questActions.js';

export interface RewardsStoreState extends RewardsData {
  readonly isLoaded: boolean;
  load(): Promise<void>;
  refreshQueue(): Promise<void>;
  saveData(next: RewardsData): Promise<void>;
  earnChest(kind: TimedChestKind, source: ChestSource, sourceId: string): Promise<EarnChestResult>;
  openChest(chestId: string): Promise<OpenedChestResult | null>;
  speedUpWithCoins(chestId: string): Promise<SpeedUpResult>;
  reduceTime(
    chestId: string,
    ms: number,
    method?: 'video' | 'coins',
  ): Promise<{ readonly reduced: boolean; readonly minutesSaved: number }>;
  markChestAnnounced(chestId: string): Promise<void>;
  claimDailyGift(options?: { readonly doubled?: boolean }): Promise<DailyGiftClaimResult>;
  ensureQuestsToday(availability?: QuestAvailabilityContext): Promise<void>;
  recordQuestEvent(event: QuestEvent): Promise<readonly QuestId[]>;
  claimQuest(questId: QuestId): Promise<{
    readonly claimed: boolean;
    readonly coinsAdded: number;
    readonly chestResult: EarnChestResult | null;
  }>;
  reset(): Promise<void>;
}

export function toRewardsData(state: RewardsStoreState): RewardsData {
  return {
    chests: state.chests,
    dailyGift: state.dailyGift,
    quests: state.quests,
    lastSeenDayKey: state.lastSeenDayKey,
  };
}

async function performRewardsLoad(ctx: RewardsActionContext): Promise<void> {
  const loaded = await getRewardsStorage().load();
  const nowMs = getRewardsClock().now();
  const chests = advanceChestQueue(loaded.chests, nowMs);
  const quests = ensureQuestsForDay(loaded.quests, {
    nowMs,
    installationId: getOrCreateDeviceId(),
    availability: resolveCurrentQuestAvailability(),
  });
  await ctx.saveData({
    ...loaded,
    chests,
    quests,
    lastSeenDayKey: loaded.lastSeenDayKey ?? getDayKey(nowMs),
  });
}

function createRewardsActions(ctx: RewardsActionContext) {
  return {
    load: () => performRewardsLoad(ctx),
    async refreshQueue(): Promise<void> {
      const current = ctx.getData();
      const chests = advanceChestQueue(current.chests, getRewardsClock().now());
      if (chests !== current.chests) await ctx.saveData({ ...current, chests });
    },
    saveData: ctx.saveData,
    earnChest: (kind: TimedChestKind, source: ChestSource, sourceId: string) =>
      executeEarnChest(ctx, { kind, source, sourceId }),
    openChest: (chestId: string) => executeOpenChest(ctx, chestId),
    speedUpWithCoins: (chestId: string) => executeSpeedUpWithCoins(ctx, chestId),
    reduceTime: (chestId: string, ms: number, method?: 'video' | 'coins') =>
      executeReduceChestTime(ctx, chestId, ms, method),
    markChestAnnounced: (chestId: string) => executeMarkChestAnnounced(ctx, chestId),
    claimDailyGift: (options?: { readonly doubled?: boolean }) =>
      executeClaimDailyGift(ctx, options),
    ensureQuestsToday: (availability?: QuestAvailabilityContext) =>
      executeEnsureQuestsToday(ctx, availability),
    recordQuestEvent: (event: QuestEvent) => executeRecordQuestEvent(ctx, event),
    claimQuest: (questId: QuestId) => executeClaimQuest(ctx, questId),
    async reset(): Promise<void> {
      await getRewardsStorage().reset();
      await ctx.saveData(DEFAULT_REWARDS_DATA);
    },
  };
}

export const useRewardsStore = create<RewardsStoreState>((set, get) => {
  const ctx: RewardsActionContext = {
    getData: () => toRewardsData(get()),
    saveData: async (next) => {
      set({ ...next, isLoaded: true });
      await getRewardsStorage().save(next);
    },
  };
  return { ...DEFAULT_REWARDS_DATA, isLoaded: false, ...createRewardsActions(ctx) };
});
