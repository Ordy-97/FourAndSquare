import { REWARDS_CONFIG, type QuestDefinition, type QuestId } from '../config/index.js';
import type {
  QuestAvailabilityContext,
  QuestProgress,
  QuestsState,
  QuestStatus,
  QuestViewItem,
} from '../model/index.js';
import { compareDayKeys, getDayKey } from './dayKey.js';

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function nextSeeded(state: { s: number }): number {
  state.s = (Math.imul(state.s, 1664525) + 1013904223) >>> 0;
  return state.s / 0x100000000;
}

function isQuestAvailable(def: QuestDefinition, ctx: QuestAvailabilityContext): boolean {
  if (def.availability === 'always') return true;
  if (def.availability === 'dailyAccessible') return ctx.dailyAccessible;
  if (def.availability === 'onlineUnlocked') return ctx.onlineUnlocked;
  return ctx.hasBonusInBag;
}

export function drawDailyQuests(
  dayKey: string,
  installationId: string,
  availability: QuestAvailabilityContext,
): readonly QuestProgress[] {
  const pool = REWARDS_CONFIG.quests.definitions.filter((d) => isQuestAvailable(d, availability));
  const candidates = [...pool];
  const prng = { s: hashSeed(`${dayKey}:${installationId}`) };
  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextSeeded(prng) * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j] as QuestDefinition;
    candidates[j] = tmp as QuestDefinition;
  }
  return candidates.slice(0, REWARDS_CONFIG.quests.drawCount).map((def) => ({
    id: def.id,
    progress: 0,
    target: def.target,
    coins: def.coins,
    claimed: false,
  }));
}

export function ensureQuestsForDay(
  quests: QuestsState,
  input: {
    readonly nowMs: number;
    readonly installationId: string;
    readonly availability: QuestAvailabilityContext;
  },
): QuestsState {
  const todayKey = getDayKey(input.nowMs);
  if (quests.dayKey !== null && compareDayKeys(todayKey, quests.dayKey) <= 0) {
    return quests;
  }
  return {
    dayKey: todayKey,
    items: [...drawDailyQuests(todayKey, input.installationId, input.availability)],
    processedEventIds: [],
    dailyChestClaimed: false,
  };
}

export function getQuestStatus(item: QuestProgress): QuestStatus {
  if (item.claimed) return 'claimed';
  if (item.progress >= item.target) return 'claimable';
  return 'todo';
}

export function buildQuestsView(quests: QuestsState): {
  readonly items: readonly QuestViewItem[];
  readonly claimableCount: number;
  readonly claimedCount: number;
  readonly completedCount: number;
  readonly dailyChestClaimed: boolean;
} {
  const items: QuestViewItem[] = quests.items.map((item) => ({
    id: item.id,
    progress: item.progress,
    target: item.target,
    coins: item.coins,
    status: getQuestStatus(item),
  }));
  const claimableCount = items.filter((i) => i.status === 'claimable').length;
  const claimedCount = items.filter((i) => i.status === 'claimed').length;
  const completedCount = items.filter((i) => i.status !== 'todo').length;
  return {
    items,
    claimableCount,
    claimedCount,
    completedCount,
    dailyChestClaimed: quests.dailyChestClaimed,
  };
}

export function findQuestItem(quests: QuestsState, questId: QuestId): QuestProgress | undefined {
  return quests.items.find((item) => item.id === questId);
}
