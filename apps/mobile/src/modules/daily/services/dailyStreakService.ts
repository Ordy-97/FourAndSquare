import { getDaysSinceEpoch } from '@fourandsquare/game-core';
import {
  DAILY_COINS_BY_STARS,
  DAILY_STREAK_CHESTS,
  type DailyStreakChestReward,
} from '../config/dailyConfig.js';
import type { DailyDayRecord, DailyStorageData } from '../model/schema.js';
import {
  awardMilestoneFreeze,
  reconcileStreakFreezeInState,
  resolveStreakAnchor,
} from './dailyStreakFreeze.js';

export interface DailyCompletionInput {
  readonly dateKey: string;
  readonly puzzleId: string;
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
  readonly nowMs: number;
  readonly enableFreezes?: boolean;
}

export interface DailyCompletionOutcome {
  readonly nextData: DailyStorageData;
  readonly isFirstCompletionToday: boolean;
  readonly coinsEarned: number;
  readonly streakChest: DailyStreakChestReward | null;
  readonly streakChanged: boolean;
  readonly freezeEarned: boolean;
  readonly todayRecord: DailyDayRecord;
}

export function isDailyUnlocked(completedLevels: Readonly<Record<string, unknown>>): boolean {
  return Boolean(completedLevels['3']);
}

export function getEffectiveStreak(
  data: DailyStorageData,
  todayKey: string,
  enableFreezes = false,
): number {
  const anchor = resolveStreakAnchor(data);
  if (!anchor || data.currentStreak <= 0) return 0;
  const gap = getDaysSinceEpoch(todayKey, anchor);
  if (gap <= 1) return data.currentStreak;
  const missedDays = gap - 1;
  return enableFreezes && missedDays <= data.freezes ? data.currentStreak : 0;
}

export function getTodayAttemptCount(data: DailyStorageData, todayKey: string): number {
  const existing = data.history[todayKey];
  if (existing) return existing.attemptsToWin;
  return data.activeAttemptDate === todayKey ? data.activeAttemptCount : 0;
}

export function recordDailyAttempt(data: DailyStorageData, todayKey: string): DailyStorageData {
  if (data.history[todayKey]) return data;
  const prev = data.activeAttemptDate === todayKey ? data.activeAttemptCount : 0;
  return {
    ...data,
    activeAttemptDate: todayKey,
    activeAttemptCount: prev + 1,
  };
}

function computeNextStreak(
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

function resolveMilestonesAndFreeze(
  reconciled: DailyStorageData,
  nextStreak: number,
  enableFreezes: boolean,
  stars: 1 | 2 | 3,
) {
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

function applyFirstCompletion(
  data: DailyStorageData,
  input: DailyCompletionInput,
): DailyCompletionOutcome {
  const enableFreezes = input.enableFreezes ?? true;
  const reconciled = reconcileStreakFreezeInState(data, input.dateKey, enableFreezes).nextData;
  const attemptsToWin = Math.max(1, getTodayAttemptCount(reconciled, input.dateKey));
  const record: DailyDayRecord = {
    puzzleId: input.puzzleId,
    stars: input.stars,
    moves: input.moves,
    attemptsToWin,
    completedAtMs: input.nowMs,
  };
  const { nextStreak, nextLastCompleted } = computeNextStreak(reconciled, input.dateKey);
  const rewards = resolveMilestonesAndFreeze(reconciled, nextStreak, enableFreezes, input.stars);

  return {
    nextData: {
      ...reconciled,
      currentStreak: nextStreak,
      bestStreak: Math.max(reconciled.bestStreak, nextStreak),
      lastCompletedDate: nextLastCompleted,
      freezes: rewards.freezes,
      claimedMilestones: rewards.claimedMilestones,
      history: { ...reconciled.history, [input.dateKey]: record },
    },
    isFirstCompletionToday: true,
    coinsEarned: rewards.coinsEarned,
    streakChest: rewards.streakChest,
    streakChanged: true,
    freezeEarned: rewards.freezeEarned,
    todayRecord: record,
  };
}

export function recordDailyCompletion(
  data: DailyStorageData,
  input: DailyCompletionInput,
): DailyCompletionOutcome {
  const existing = data.history[input.dateKey];
  if (existing) {
    return {
      nextData: data,
      isFirstCompletionToday: false,
      coinsEarned: 0,
      streakChest: null,
      streakChanged: false,
      freezeEarned: false,
      todayRecord: existing,
    };
  }
  return applyFirstCompletion(data, input);
}
