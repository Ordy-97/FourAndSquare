import { getDaysSinceEpoch } from '@fourandsquare/game-core';
import {
  DAILY_COINS_BY_STARS,
  DAILY_STREAK_CHESTS,
  type DailyStreakChestReward,
} from '../config/dailyConfig.js';
import type { DailyDayRecord, DailyStorageData } from '../model/schema.js';

export interface DailyCompletionInput {
  readonly dateKey: string;
  readonly puzzleId: string;
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
  readonly nowMs: number;
}

export interface DailyCompletionOutcome {
  readonly nextData: DailyStorageData;
  readonly isFirstCompletionToday: boolean;
  readonly coinsEarned: number;
  readonly streakChest: DailyStreakChestReward | null;
  readonly streakChanged: boolean;
  readonly todayRecord: DailyDayRecord;
}

export function isDailyUnlocked(completedLevels: Readonly<Record<string, unknown>>): boolean {
  return Boolean(completedLevels['3']);
}

export function getEffectiveStreak(data: DailyStorageData, todayKey: string): number {
  if (!data.lastCompletedDate || data.currentStreak <= 0) return 0;
  const gap = getDaysSinceEpoch(todayKey, data.lastCompletedDate);
  if (gap === 0 || gap === 1) return data.currentStreak;
  return 0;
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

function findMilestoneChest(
  nextStreak: number,
  claimedMilestones: readonly number[],
): DailyStreakChestReward | null {
  return (
    DAILY_STREAK_CHESTS.find(
      (c) => c.milestoneDays === nextStreak && !claimedMilestones.includes(c.milestoneDays),
    ) ?? null
  );
}

function computeNextStreak(data: DailyStorageData, dateKey: string): number {
  if (!data.lastCompletedDate) return 1;
  const gap = getDaysSinceEpoch(dateKey, data.lastCompletedDate);
  if (gap === 1) return data.currentStreak + 1;
  if (gap === 0) return Math.max(1, data.currentStreak);
  return 1;
}

function applyFirstCompletion(
  data: DailyStorageData,
  input: DailyCompletionInput,
): DailyCompletionOutcome {
  const attemptsToWin = Math.max(1, getTodayAttemptCount(data, input.dateKey));
  const record: DailyDayRecord = {
    puzzleId: input.puzzleId,
    stars: input.stars,
    moves: input.moves,
    attemptsToWin,
    completedAtMs: input.nowMs,
  };
  const nextStreak = computeNextStreak(data, input.dateKey);
  const streakChest = findMilestoneChest(nextStreak, data.claimedMilestones);
  const claimedMilestones = streakChest
    ? [...data.claimedMilestones, streakChest.milestoneDays]
    : data.claimedMilestones;
  const coinsEarned = DAILY_COINS_BY_STARS[input.stars] + (streakChest?.coins ?? 0);

  return {
    nextData: {
      ...data,
      currentStreak: nextStreak,
      bestStreak: Math.max(data.bestStreak, nextStreak),
      lastCompletedDate: input.dateKey,
      claimedMilestones,
      history: { ...data.history, [input.dateKey]: record },
    },
    isFirstCompletionToday: true,
    coinsEarned,
    streakChest,
    streakChanged: true,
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
      todayRecord: existing,
    };
  }
  return applyFirstCompletion(data, input);
}
