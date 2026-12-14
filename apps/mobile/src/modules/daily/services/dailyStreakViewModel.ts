import { getDaysSinceEpoch } from '@fourandsquare/game-core';
import {
  DAILY_STREAK_CHESTS,
  STREAK_FREEZE_MAX,
  STREAK_FREEZE_MILESTONE_DAYS,
  type DailyStreakChestReward,
} from '../config/dailyConfig.js';
import type { DailyStorageData } from '../model/schema.js';
import { reconcileStreakFreezeInState, shiftUtcDateKey } from './dailyStreakFreeze.js';
import { getEffectiveStreak } from './dailyStreakService.js';

export type StreakDayStatus = 'done' | 'frozen' | 'todayPending' | 'missed' | 'future';

export interface StreakWeekDay {
  readonly dateKey: string;
  readonly weekdayIndex: number;
  readonly status: StreakDayStatus;
  readonly stars: 0 | 1 | 2 | 3;
  readonly isToday: boolean;
}

export interface DailyStreakViewModel {
  readonly streak: number;
  readonly bestStreak: number;
  readonly solvedToday: boolean;
  readonly freezes: number;
  readonly savedByFreeze: boolean;
  readonly weekDays: readonly StreakWeekDay[];
  readonly claimedMilestones: readonly number[];
  readonly nextChest: (DailyStreakChestReward & { readonly remainingDays: number }) | null;
  readonly freezeCycleDays: number;
}

function resolveDayStatus(
  dateKey: string,
  todayKey: string,
  data: DailyStorageData,
): { readonly status: StreakDayStatus; readonly stars: 0 | 1 | 2 | 3 } {
  const record = data.history[dateKey];
  if (record) return { status: 'done', stars: record.stars };
  const diff = getDaysSinceEpoch(dateKey, todayKey);
  if (diff > 0) return { status: 'future', stars: 0 };
  if (data.lastFreezeDate === dateKey) return { status: 'frozen', stars: 0 };
  if (diff === 0) return { status: 'todayPending', stars: 0 };
  return { status: 'missed', stars: 0 };
}

function buildWeekDays(todayKey: string, data: DailyStorageData): readonly StreakWeekDay[] {
  const [y = 2026, m = 1, d = 1] = todayKey.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  return Array.from({ length: 7 }, (_, i) => {
    const dateKey = shiftUtcDateKey(todayKey, mondayOffset + i);
    const { status, stars } = resolveDayStatus(dateKey, todayKey, data);
    return {
      dateKey,
      weekdayIndex: i,
      status,
      stars,
      isToday: dateKey === todayKey,
    };
  });
}

function findNextChest(
  streak: number,
  claimedMilestones: readonly number[],
): (DailyStreakChestReward & { readonly remainingDays: number }) | null {
  const target = DAILY_STREAK_CHESTS.find(
    (c) =>
      c.milestoneDays > streak ||
      (c.milestoneDays === streak && !claimedMilestones.includes(c.milestoneDays)),
  );
  if (!target) return null;
  return {
    ...target,
    remainingDays: Math.max(0, target.milestoneDays - streak),
  };
}

export function buildDailyStreakViewModel(
  rawData: DailyStorageData,
  todayKey: string,
  dailyPlus: boolean,
): DailyStreakViewModel {
  const data = reconcileStreakFreezeInState(rawData, todayKey, dailyPlus).nextData;
  const streak = getEffectiveStreak(data, todayKey, dailyPlus);
  const solvedToday = Boolean(data.history[todayKey]);
  const yesterdayKey = shiftUtcDateKey(todayKey, -1);
  const savedByFreeze =
    !solvedToday &&
    streak > 0 &&
    data.lastFreezeDate === yesterdayKey &&
    !data.history[yesterdayKey];

  return {
    streak,
    bestStreak: Math.max(data.bestStreak, streak),
    solvedToday,
    freezes: Math.min(STREAK_FREEZE_MAX, data.freezes),
    savedByFreeze,
    weekDays: buildWeekDays(todayKey, data),
    claimedMilestones: data.claimedMilestones,
    nextChest: findNextChest(streak, data.claimedMilestones),
    freezeCycleDays: streak % STREAK_FREEZE_MILESTONE_DAYS,
  };
}
