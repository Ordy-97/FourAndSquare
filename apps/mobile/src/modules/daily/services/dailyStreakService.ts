import { getDaysSinceEpoch } from '@fourandsquare/game-core';
import type { DailyStreakChestReward } from '../config/dailyConfig.js';
import type { DailyDayRecord, DailyStorageData } from '../model/schema.js';
import { computeNextStreak, resolveMilestonesAndFreeze } from './dailyCompletionHelpers.js';
import { reconcileStreakFreezeInState, resolveStreakAnchor } from './dailyStreakFreeze.js';

export interface DailyCompletionInput {
  readonly dateKey: string;
  readonly puzzleId: string;
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
  readonly nowMs: number;
  readonly attemptElapsedMs?: number;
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
  return enableFreezes && gap - 1 <= data.freezes ? data.currentStreak : 0;
}

export function getTodayAttemptCount(data: DailyStorageData, todayKey: string): number {
  const existing = data.history[todayKey];
  if (existing) return existing.attemptsToWin;
  return data.activeAttemptDate === todayKey ? data.activeAttemptCount : 0;
}

export function recordDailyAttempt(data: DailyStorageData, todayKey: string): DailyStorageData {
  if (data.history[todayKey]) return data;
  const sameDay = data.activeAttemptDate === todayKey;
  return {
    ...data,
    activeAttemptDate: todayKey,
    activeAttemptCount: (sameDay ? data.activeAttemptCount : 0) + 1,
    activeAttemptElapsedMs: sameDay ? (data.activeAttemptElapsedMs ?? 0) : 0,
  };
}

export function recordDailyAttemptElapsed(
  data: DailyStorageData,
  todayKey: string,
  elapsedMs: number,
): DailyStorageData {
  if (data.history[todayKey] || elapsedMs <= 0) return data;
  const base = data.activeAttemptDate === todayKey ? (data.activeAttemptElapsedMs ?? 0) : 0;
  return {
    ...data,
    activeAttemptDate: todayKey,
    activeAttemptElapsedMs: base + Math.max(0, Math.round(elapsedMs)),
  };
}

function applyFirstCompletion(
  data: DailyStorageData,
  input: DailyCompletionInput,
): DailyCompletionOutcome {
  const enableFreezes = input.enableFreezes ?? true;
  const reconciled = reconcileStreakFreezeInState(data, input.dateKey, enableFreezes).nextData;
  const attemptsToWin = Math.max(1, getTodayAttemptCount(reconciled, input.dateKey));
  const prevElapsed =
    reconciled.activeAttemptDate === input.dateKey ? (reconciled.activeAttemptElapsedMs ?? 0) : 0;
  const totalTimeMs = Math.max(
    1,
    prevElapsed + Math.max(0, Math.round(input.attemptElapsedMs ?? 0)),
  );
  const record: DailyDayRecord = {
    puzzleId: input.puzzleId,
    stars: input.stars,
    moves: input.moves,
    attemptsToWin,
    totalTimeMs,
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
      activeAttemptElapsedMs: 0,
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
