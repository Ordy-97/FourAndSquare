import { DAILY_DIFFICULTY_CONFIG, type BonusId } from '@fourandsquare/game-core';

export const DAILY_STORAGE_KEY = 'fourandsquare:daily:v1';
export const DAILY_SCHEMA_VERSION = 3;
export const DAILY_UNLOCK_LEVEL = 3;
export const DAILY_HINT_AFTER_FAILED_ATTEMPTS = DAILY_DIFFICULTY_CONFIG.hintAfterFailedAttempts;
export const STREAK_FREEZE_MAX = 2;
export const STREAK_FREEZE_MILESTONE_DAYS = 7;
export const DAILY_FREEZE_SAVED_MS = 2000;

export const DAILY_COINS_BY_STARS: Readonly<Record<1 | 2 | 3, number>> = {
  1: 50,
  2: 75,
  3: 100,
};

export interface DailyStreakChestReward {
  readonly milestoneDays: 3 | 7 | 14;
  readonly coins: number;
  readonly bonusId: BonusId;
  readonly bonusCount: number;
}

// TODO(spec): Valider le contenu exact des coffres de série 3j / 7j / 14j du Défi du jour
export const DAILY_STREAK_CHESTS: readonly DailyStreakChestReward[] = [
  { milestoneDays: 3, coins: 150, bonusId: 'hint', bonusCount: 1 },
  { milestoneDays: 7, coins: 300, bonusId: 'undo', bonusCount: 2 },
  { milestoneDays: 14, coins: 600, bonusId: 'lock', bonusCount: 2 },
] as const;
