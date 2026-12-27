import type { BonusId } from '@fourandsquare/game-core';

export const REWARDS_STORAGE_KEY = 'fourandsquare:rewards:v1';
export const REWARDS_SCHEMA_VERSION = 1;

export const CHEST_KINDS = ['bois', 'argent', 'or', 'etoile'] as const;
export type ChestKind = (typeof CHEST_KINDS)[number];
export type TimedChestKind = 'bois' | 'argent' | 'or';

export const CHEST_SOURCES = ['adventure', 'dailyGift', 'quests', 'shop', 'shopVideo'] as const;
export type ChestSource = (typeof CHEST_SOURCES)[number];

export const QUEST_IDS = [
  'winLevels',
  'formSquares',
  'threeStars',
  'dailyChallenge',
  'playLoungeOrFriend',
  'useBonus',
] as const;
export type QuestId = (typeof QUEST_IDS)[number];

export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;

export interface TimedChestRule {
  readonly durationMs: number;
  readonly minCoins: number;
  readonly maxCoins: number;
  readonly minBonuses: number;
  readonly maxBonuses: number;
  readonly bonusChance: number;
  readonly lifeChance: number;
  readonly rareFrameChance: number;
  readonly rareFrameFallbackCoins: number;
}

export type DailyGiftRewardSpec =
  | { readonly type: 'coins'; readonly amount: number }
  | { readonly type: 'bonus'; readonly bonusId: BonusId; readonly count: number }
  | { readonly type: 'chest'; readonly kind: 'or' };

export interface DailyGiftCalendarEntry {
  readonly dayIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  readonly reward: DailyGiftRewardSpec;
}

export interface QuestDefinition {
  readonly id: QuestId;
  readonly target: number;
  readonly coins: number;
  readonly availability: 'always' | 'dailyAccessible' | 'onlineUnlocked' | 'hasBonus';
}

export const REWARDS_CONFIG = {
  slots: {
    maxActive: 3,
    maxReserve: 1,
    goldDailyGiftFullCoins: 250,
    maxHistoryIds: 200,
    maxRecentResults: 20,
    videoSpeedUpMs: 30 * MINUTE_MS,
  },
  chests: {
    bois: {
      durationMs: 15 * MINUTE_MS,
      minCoins: 20,
      maxCoins: 40,
      minBonuses: 1,
      maxBonuses: 1,
      bonusChance: 0.3,
      lifeChance: 0,
      rareFrameChance: 0,
      rareFrameFallbackCoins: 0,
    },
    argent: {
      durationMs: HOUR_MS,
      minCoins: 80,
      maxCoins: 150,
      minBonuses: 1,
      maxBonuses: 2,
      bonusChance: 1,
      lifeChance: 1 / 3,
      rareFrameChance: 0,
      rareFrameFallbackCoins: 0,
    },
    or: {
      durationMs: 3 * HOUR_MS,
      minCoins: 200,
      maxCoins: 300,
      minBonuses: 2,
      maxBonuses: 2,
      bonusChance: 1,
      lifeChance: 0,
      rareFrameChance: 0.1,
      rareFrameFallbackCoins: 150,
    },
  } satisfies Record<TimedChestKind, TimedChestRule>,
  dailyGift: [
    { dayIndex: 1, reward: { type: 'coins', amount: 50 } },
    { dayIndex: 2, reward: { type: 'bonus', bonusId: 'hint', count: 1 } },
    { dayIndex: 3, reward: { type: 'coins', amount: 80 } },
    { dayIndex: 4, reward: { type: 'bonus', bonusId: 'undo', count: 2 } },
    { dayIndex: 5, reward: { type: 'coins', amount: 120 } },
    { dayIndex: 6, reward: { type: 'bonus', bonusId: 'hourglass', count: 2 } },
    { dayIndex: 7, reward: { type: 'chest', kind: 'or' } },
  ] as readonly DailyGiftCalendarEntry[],
  quests: {
    drawCount: 3,
    completionChestKind: 'argent' as const,
    definitions: [
      { id: 'winLevels', target: 2, coins: 20, availability: 'always' },
      { id: 'formSquares', target: 12, coins: 30, availability: 'always' },
      { id: 'threeStars', target: 1, coins: 40, availability: 'always' },
      { id: 'dailyChallenge', target: 1, coins: 30, availability: 'dailyAccessible' },
      { id: 'playLoungeOrFriend', target: 1, coins: 30, availability: 'onlineUnlocked' },
      { id: 'useBonus', target: 2, coins: 20, availability: 'hasBonus' },
    ] as readonly QuestDefinition[],
  },
} as const;

const FALLBACK_QUEST: QuestDefinition = {
  id: 'winLevels',
  target: 2,
  coins: 20,
  availability: 'always',
};
const FALLBACK_GIFT: DailyGiftCalendarEntry = {
  dayIndex: 1,
  reward: { type: 'coins', amount: 50 },
};

export function getQuestDefinition(id: QuestId): QuestDefinition {
  return REWARDS_CONFIG.quests.definitions.find((q) => q.id === id) ?? FALLBACK_QUEST;
}

export function getDailyGiftEntry(dayIndex: number): DailyGiftCalendarEntry {
  const normalized = ((Math.max(1, Math.floor(dayIndex)) - 1) % 7) + 1;
  return REWARDS_CONFIG.dailyGift.find((e) => e.dayIndex === normalized) ?? FALLBACK_GIFT;
}
