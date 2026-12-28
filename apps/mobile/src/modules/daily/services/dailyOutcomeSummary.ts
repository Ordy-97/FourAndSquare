import type { DailyFamilyId } from '@fourandsquare/game-core';
import type { DailyStreakChestReward } from '../config/dailyConfig.js';
import type { DailyCompletionOutcome } from '../services/dailyStreakService.js';

export interface DailyOutcomeSummary {
  readonly isVictory: boolean;
  readonly stars: 0 | 1 | 2 | 3;
  readonly moves: number;
  readonly optimum: number;
  readonly attempts: number;
  readonly totalTimeMs: number;
  readonly streak: number;
  readonly coinsEarned: number;
  readonly stonesEarned: number;
  readonly freezeEarned: boolean;
  readonly streakChest: DailyStreakChestReward | null;
  readonly isFirstCompletionToday: boolean;
  readonly families?: readonly DailyFamilyId[];
  readonly hintUsed?: boolean;
}

export function buildDailySummary(params: {
  readonly outcome: DailyCompletionOutcome;
  readonly stars: 0 | 1 | 2 | 3;
  readonly moves: number;
  readonly optimum: number;
  readonly stonesEarned: number;
  readonly families?: readonly DailyFamilyId[];
  readonly hintUsed?: boolean;
}): DailyOutcomeSummary {
  const { outcome, stars, moves, optimum, stonesEarned, families, hintUsed } = params;
  return {
    isVictory: true,
    stars,
    moves,
    optimum,
    attempts: outcome.todayRecord.attemptsToWin,
    totalTimeMs: outcome.todayRecord.totalTimeMs ?? 0,
    streak: outcome.nextData.currentStreak,
    coinsEarned: outcome.coinsEarned,
    stonesEarned,
    freezeEarned: outcome.freezeEarned,
    streakChest: outcome.streakChest,
    isFirstCompletionToday: outcome.isFirstCompletionToday,
    families,
    hintUsed: Boolean(hintUsed || outcome.todayRecord.hintUsed),
  };
}
