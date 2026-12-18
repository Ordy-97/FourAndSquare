import { getDaysSinceEpoch, toUtcDateKey } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { STREAK_FREEZE_MAX, STREAK_FREEZE_MILESTONE_DAYS } from '../config/dailyConfig.js';
import type { DailyStorageData } from '../model/schema.js';
import { getDailyStorage } from '../storage/dailyStorage.js';

export interface StreakFreezeReconcileResult {
  readonly nextData: DailyStorageData;
  readonly freezesUsed: number;
  readonly streakReset: boolean;
  readonly preservedStreak: number;
  readonly changed: boolean;
}

export function shiftUtcDateKey(dateKey: string, deltaDays: number): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number);
  return toUtcDateKey(Date.UTC(y, m - 1, d + deltaDays));
}

export function resolveStreakAnchor(data: DailyStorageData): string | null {
  if (!data.lastCompletedDate) return data.lastFreezeDate;
  if (!data.lastFreezeDate) return data.lastCompletedDate;
  return getDaysSinceEpoch(data.lastCompletedDate, data.lastFreezeDate) >= 0
    ? data.lastCompletedDate
    : data.lastFreezeDate;
}

export function awardMilestoneFreeze(
  freezes: number,
  nextStreak: number,
  prevStreak: number,
  enabled: boolean,
): { readonly freezes: number; readonly freezeEarned: boolean } {
  if (!enabled || nextStreak <= prevStreak || nextStreak <= 0) {
    return { freezes, freezeEarned: false };
  }
  if (nextStreak % STREAK_FREEZE_MILESTONE_DAYS !== 0) {
    return { freezes, freezeEarned: false };
  }
  const next = Math.min(STREAK_FREEZE_MAX, freezes + 1);
  return { freezes: next, freezeEarned: next > freezes };
}

function noopReconcile(
  data: DailyStorageData,
  preservedStreak: number,
): StreakFreezeReconcileResult {
  return {
    nextData: data,
    freezesUsed: 0,
    streakReset: false,
    preservedStreak,
    changed: false,
  };
}

export function reconcileStreakFreezeInState(
  data: DailyStorageData,
  todayKey: string,
  enableFreeze: boolean,
): StreakFreezeReconcileResult {
  const anchor = resolveStreakAnchor(data);
  if (!anchor || data.currentStreak <= 0) return noopReconcile(data, 0);
  const gap = getDaysSinceEpoch(todayKey, anchor);
  if (gap <= 1) return noopReconcile(data, data.currentStreak);
  const missedDays = gap - 1;
  if (enableFreeze && missedDays <= data.freezes) {
    return {
      nextData: {
        ...data,
        freezes: data.freezes - missedDays,
        lastFreezeDate: shiftUtcDateKey(todayKey, -1),
      },
      freezesUsed: missedDays,
      streakReset: false,
      preservedStreak: data.currentStreak,
      changed: true,
    };
  }
  return {
    nextData: { ...data, currentStreak: 0 },
    freezesUsed: 0,
    streakReset: true,
    preservedStreak: 0,
    changed: true,
  };
}

export async function reconcileAndPersistDailyStreak(
  todayKey: string,
): Promise<StreakFreezeReconcileResult> {
  const storage = getDailyStorage();
  const data = await storage.load();
  const res = reconcileStreakFreezeInState(data, todayKey, isFeatureEnabled('dailyPlus'));
  if (res.changed) {
    await storage.save(res.nextData);
  }
  if (res.freezesUsed > 0) {
    analyticsService.track({
      eventName: 'daily_streak_freeze_used',
      properties: { streak_days: res.preservedStreak },
    });
  }
  return res;
}
