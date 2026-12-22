import { REWARDS_CONFIG, type QuestId } from '../config/index.js';
import type { QuestEvent, QuestProgress, QuestsState } from '../model/index.js';

function appendBounded(list: readonly string[], id: string, max: number): string[] {
  const next = list.includes(id) ? [...list] : [...list, id];
  return next.length > max ? next.slice(next.length - max) : next;
}

const SIMPLE_EVENT_MAP: Partial<Record<QuestEvent['type'], QuestId>> = {
  dailyChallengeDone: 'dailyChallenge',
  loungeOrFriendPlayed: 'playLoungeOrFriend',
};

function getAdventureWinDelta(itemId: QuestId, stars: number): number {
  if (itemId === 'winLevels') return 1;
  return itemId === 'threeStars' && stars >= 3 ? 1 : 0;
}

function getQuestDelta(item: QuestProgress, event: QuestEvent): number {
  if (event.type === 'adventureWin') return getAdventureWinDelta(item.id, event.stars);
  if (event.type === 'squaresFormed') {
    return item.id === 'formSquares' ? Math.max(0, Math.floor(event.count)) : 0;
  }
  if (event.type === 'bonusUsed') {
    return item.id === 'useBonus' ? Math.max(1, Math.floor(event.count ?? 1)) : 0;
  }
  return SIMPLE_EVENT_MAP[event.type] === item.id ? 1 : 0;
}

function advanceSingleQuest(
  item: QuestProgress,
  event: QuestEvent,
  newlyCompletedIds: QuestId[],
): { readonly item: QuestProgress; readonly changed: boolean } {
  if (item.claimed || item.progress >= item.target) return { item, changed: false };
  const delta = getQuestDelta(item, event);
  if (delta <= 0) return { item, changed: false };
  const nextProgress = Math.min(item.target, item.progress + delta);
  if (nextProgress >= item.target && item.progress < item.target) {
    newlyCompletedIds.push(item.id);
  }
  return { item: { ...item, progress: nextProgress }, changed: true };
}

export function applyQuestEvent(
  quests: QuestsState,
  event: QuestEvent,
): {
  readonly quests: QuestsState;
  readonly changed: boolean;
  readonly newlyCompletedIds: readonly QuestId[];
} {
  if (quests.processedEventIds.includes(event.eventId) || quests.items.length === 0) {
    return { quests, changed: false, newlyCompletedIds: [] };
  }
  const newlyCompletedIds: QuestId[] = [];
  let progressed = false;
  const nextItems = quests.items.map((item) => {
    const res = advanceSingleQuest(item, event, newlyCompletedIds);
    if (res.changed) progressed = true;
    return res.item;
  });
  if (!progressed) return { quests, changed: false, newlyCompletedIds: [] };
  return {
    quests: {
      ...quests,
      items: nextItems,
      processedEventIds: appendBounded(
        quests.processedEventIds,
        event.eventId,
        REWARDS_CONFIG.slots.maxHistoryIds,
      ),
    },
    changed: true,
    newlyCompletedIds,
  };
}

export function markQuestClaimed(
  quests: QuestsState,
  questId: QuestId,
): {
  readonly quests: QuestsState;
  readonly coins: number;
  readonly shouldAwardDailyChest: boolean;
} {
  const target = quests.items.find((i) => i.id === questId);
  if (!target || target.claimed || target.progress < target.target) {
    return { quests, coins: 0, shouldAwardDailyChest: false };
  }
  const nextItems = quests.items.map((i) => (i.id === questId ? { ...i, claimed: true } : i));
  const allClaimed =
    nextItems.length >= REWARDS_CONFIG.quests.drawCount && nextItems.every((i) => i.claimed);
  const shouldAwardDailyChest = allClaimed && !quests.dailyChestClaimed;
  return {
    quests: {
      ...quests,
      items: nextItems,
      dailyChestClaimed: quests.dailyChestClaimed || shouldAwardDailyChest,
    },
    coins: target.coins,
    shouldAwardDailyChest,
  };
}
