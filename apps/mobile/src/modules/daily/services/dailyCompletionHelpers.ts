import { getDaysSinceEpoch } from '@fourandsquare/game-core';
import {
  DAILY_COINS_BY_STARS,
  DAILY_STREAK_CHESTS,
  type DailyStreakChestReward,
} from '../config/dailyConfig.js';
import type { DailyStorageData } from '../model/schema.js';
import { awardMilestoneFreeze, resolveStreakAnchor } from './dailyStreakFreeze.js';

export function computeNextStreak(
  data: DailyStorageData,
  dateKey: string,
): { readonly nextStreak: number; readonly nextLastCompleted: string } {
  const anchor = resolveStreakAnchor(data);
  if (!anchor || data.currentStreak <= 0) return { nextStreak: 1, nextLastCompleted: dateKey };
  const gap = getDaysSinceEpoch(dateKey, anchor);
  if (gap === 1) return { nextStreak: data.currentStreak + 1, nextLastCompleted: dateKey };
  if (gap <= 0) {
    const keepLast = gap < 0 && data.lastCompletedDate ? data.lastCompletedDate : dateKey;
    return { nextStreak: Math.max(1, data.currentStreak), nextLastCompleted: keepLast };
  }
  return { nextStreak: 1, nextLastCompleted: dateKey };
}

export function resolveMilestonesAndFreeze(
  reconciled: DailyStorageData,
  nextStreak: number,
  enableFreezes: boolean,
  stars: 1 | 2 | 3,
): {
  readonly freezes: number;
  readonly freezeEarned: boolean;
  readonly streakChest: DailyStreakChestReward | null;
  readonly claimedMilestones: number[];
  readonly coinsEarned: number;
} {
  const freezeRes = awardMilestoneFreeze(
    reconciled.freezes,
    nextStreak,
    reconciled.currentStreak,
    enableFreezes,
  );
  const streakChest =
    DAILY_STREAK_CHESTS.find(
      (c) =>
        c.milestoneDays === nextStreak && !reconciled.claimedMilestones.includes(c.milestoneDays),
    ) ?? null;
  const claimedMilestones = streakChest
    ? [...reconciled.claimedMilestones, streakChest.milestoneDays]
    : reconciled.claimedMilestones;
  const coinsEarned = DAILY_COINS_BY_STARS[stars] + (streakChest?.coins ?? 0);
  return { ...freezeRes, streakChest, claimedMilestones, coinsEarned };
}

export function computeCumulatedTimeMs(
  reconciled: DailyStorageData,
  dateKey: string,
  attemptElapsedMs?: number,
): number {
  const prevElapsed =
    reconciled.activeAttemptDate === dateKey ? (reconciled.activeAttemptElapsedMs ?? 0) : 0;
  return Math.max(1, prevElapsed + Math.max(0, Math.round(attemptElapsedMs ?? 0)));
}
