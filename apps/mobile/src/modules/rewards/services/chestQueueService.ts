import { REWARDS_CONFIG, type ChestSource, type TimedChestKind } from '../config/index.js';
import type { ChestItem, ChestsState, EarnChestResult, OpenedChestResult } from '../model/index.js';
import { advanceChestQueue } from './chestTimer.js';

export interface EnqueueChestInput {
  readonly kind: TimedChestKind;
  readonly source: ChestSource;
  readonly sourceId: string;
  readonly nowMs: number;
  readonly id?: string;
}

function appendBounded(list: readonly string[], item: string, max: number): string[] {
  const next = list.includes(item) ? [...list] : [...list, item];
  return next.length > max ? next.slice(next.length - max) : next;
}

function createChestItem(input: EnqueueChestInput): ChestItem {
  const durationMs = REWARDS_CONFIG.chests[input.kind].durationMs;
  return {
    id: input.id ?? `chest_${input.source}_${input.sourceId}`,
    kind: input.kind,
    source: input.source,
    sourceId: input.sourceId,
    earnedAt: input.nowMs,
    startedAt: null,
    durationMs,
    readyAt: null,
  };
}

export function enqueueChest(
  chests: ChestsState,
  input: EnqueueChestInput,
): { readonly chests: ChestsState; readonly result: EarnChestResult } {
  const advanced = advanceChestQueue(chests, input.nowMs);
  if (advanced.earnedSourceIds.includes(input.sourceId)) {
    return { chests: advanced, result: { earned: false, reason: 'duplicate' } };
  }

  const maxSlots = REWARDS_CONFIG.slots.maxActive;
  const maxIds = REWARDS_CONFIG.slots.maxHistoryIds;
  const hasFreeSlot = advanced.slots.length < maxSlots;
  const hasFreeReserve = advanced.reserve === null;

  if (!hasFreeSlot && !hasFreeReserve) {
    if (input.kind === 'or' && input.source === 'dailyGift') {
      const convertedToCoins = REWARDS_CONFIG.slots.goldDailyGiftFullCoins;
      return {
        chests: {
          ...advanced,
          earnedSourceIds: appendBounded(advanced.earnedSourceIds, input.sourceId, maxIds),
        },
        result: { earned: false, reason: 'full', convertedToCoins },
      };
    }
    return { chests: advanced, result: { earned: false, reason: 'full' } };
  }

  const item = createChestItem(input);
  const nextSourceIds = appendBounded(advanced.earnedSourceIds, input.sourceId, maxIds);
  if (hasFreeSlot) {
    const nextChests = advanceChestQueue(
      { ...advanced, slots: [...advanced.slots, item], earnedSourceIds: nextSourceIds },
      input.nowMs,
    );
    const stored = nextChests.slots.find((c) => c.id === item.id) ?? item;
    return { chests: nextChests, result: { earned: true, chest: stored, inReserve: false } };
  }

  return {
    chests: { ...advanced, reserve: item, earnedSourceIds: nextSourceIds },
    result: { earned: true, chest: item, inReserve: true },
  };
}

export function removeOpenedChest(
  chests: ChestsState,
  chestId: string,
  openedResult: OpenedChestResult,
  nowMs: number,
): ChestsState {
  const filteredSlots = chests.slots.filter((c) => c.id !== chestId);
  const promoteReserve =
    filteredSlots.length < REWARDS_CONFIG.slots.maxActive && chests.reserve !== null;
  const nextSlots =
    promoteReserve && chests.reserve !== null ? [...filteredSlots, chests.reserve] : filteredSlots;
  const nextReserve = promoteReserve ? null : chests.reserve;
  const nextOpenedIds = appendBounded(
    chests.openedChestIds,
    chestId,
    REWARDS_CONFIG.slots.maxHistoryIds,
  );
  const maxRecent = REWARDS_CONFIG.slots.maxRecentResults;
  const filteredRecent = chests.recentOpenedResults.filter((r) => r.chestId !== chestId);
  const nextRecent = [...filteredRecent, openedResult].slice(-maxRecent);
  const nextState: ChestsState = {
    ...chests,
    slots: nextSlots,
    reserve: nextReserve,
    openedChestIds: nextOpenedIds,
    announcedReadyChestIds: chests.announcedReadyChestIds.filter((id) => id !== chestId),
    recentOpenedResults: nextRecent,
  };
  return advanceChestQueue(nextState, nowMs);
}

export function markChestAnnouncedInState(chests: ChestsState, chestId: string): ChestsState {
  if (chests.announcedReadyChestIds.includes(chestId)) return chests;
  return {
    ...chests,
    announcedReadyChestIds: appendBounded(
      chests.announcedReadyChestIds,
      chestId,
      REWARDS_CONFIG.slots.maxHistoryIds,
    ),
  };
}
