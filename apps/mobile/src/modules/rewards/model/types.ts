import type { z } from 'zod';
import type {
  chestItemSchema,
  chestRewardContentSchema,
  chestsStateSchema,
  dailyGiftStateSchema,
  openedChestResultSchema,
  questProgressSchema,
  questsStateSchema,
  rewardsDataSchema,
} from './schema.js';

export type ChestItem = z.infer<typeof chestItemSchema>;
export type ChestRewardContent = z.infer<typeof chestRewardContentSchema>;
export type OpenedChestResult = z.infer<typeof openedChestResultSchema>;
export type ChestsState = z.infer<typeof chestsStateSchema>;
export type DailyGiftState = z.infer<typeof dailyGiftStateSchema>;
export type QuestProgress = z.infer<typeof questProgressSchema>;
export type QuestsState = z.infer<typeof questsStateSchema>;
export type RewardsData = z.infer<typeof rewardsDataSchema>;

export type ChestDropReason = 'victory' | 'threeStarsFirstTry' | 'boss' | 'quests' | 'dailyGift';

export type EarnChestResult =
  | { readonly earned: true; readonly chest: ChestItem; readonly inReserve: boolean }
  | {
      readonly earned: false;
      readonly reason: 'full';
      readonly convertedToCoins?: number;
    }
  | { readonly earned: false; readonly reason: 'duplicate' };

export type QuestAvailabilityContext = {
  readonly dailyAccessible: boolean;
  readonly onlineUnlocked: boolean;
  readonly hasBonusInBag: boolean;
};

export type QuestStatus = 'todo' | 'claimable' | 'claimed';

export interface QuestViewItem {
  readonly id: QuestProgress['id'];
  readonly progress: number;
  readonly target: number;
  readonly coins: number;
  readonly status: QuestStatus;
}

export type QuestEvent =
  | { readonly type: 'adventureWin'; readonly eventId: string; readonly stars: number }
  | { readonly type: 'squaresFormed'; readonly eventId: string; readonly count: number }
  | { readonly type: 'dailyChallengeDone'; readonly eventId: string }
  | { readonly type: 'loungeOrFriendPlayed'; readonly eventId: string }
  | { readonly type: 'bonusUsed'; readonly eventId: string; readonly count?: number };

export interface DailyGiftClaimResult {
  readonly claimed: boolean;
  readonly dayIndex: number;
  readonly doubled: boolean;
  readonly coinsAdded: number;
  readonly bonusAdded: { readonly bonusId: string; readonly count: number } | null;
  readonly chestResult: EarnChestResult | null;
}

export interface SpeedUpResult {
  readonly success: boolean;
  readonly reason?: 'not_found' | 'already_ready' | 'insufficient_coins';
  readonly cost?: number;
  readonly missingCoins?: number;
}
