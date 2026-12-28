import { useEffect, type MutableRefObject } from 'react';
import {
  detectMotifs,
  type BonusId,
  type DailyPuzzleEntry,
  type GameEndResult,
  type GameState,
} from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useMotifsStore } from '../../motifs/index.js';
import type { DailyStorageData } from '../model/schema.js';
import type { DailyLeaderboardResult } from '../services/dailyCommunityService.js';
import { getTodayAttemptCount, recordDailyAttemptElapsed } from '../services/dailyStreakService.js';
import {
  finalizeDailyVictory,
  type DailyOutcomeSummary,
} from '../services/dailyVictoryProcessor.js';
import { getDailyStorage } from '../storage/dailyStorage.js';

export interface DailyEndEffectParams {
  readonly endResult: GameEndResult;
  readonly gameState?: GameState;
  readonly history?: readonly GameState[];
  readonly bonusUsed?: readonly BonusId[];
  readonly attemptKey?: number;
  readonly movesCount: number;
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly storage: DailyStorageData;
  readonly hintUsed?: boolean;
  readonly handledEndRef: MutableRefObject<boolean>;
  readonly startIllumination: (victory: boolean) => void;
  readonly setStorage: (data: DailyStorageData) => void;
  readonly setOutcome: (outcome: DailyOutcomeSummary) => void;
  readonly setSolveRatePct: (pct: number | null) => void;
  readonly setLeaderboard: (lb: DailyLeaderboardResult | null) => void;
  readonly onDefeat?: () => void;
}

function recordDailyMotifs(p: DailyEndEffectParams): void {
  if (!isFeatureEnabled('motifs') || !p.gameState) return;
  const detected = detectMotifs(p.history ?? [], p.gameState, {
    localPlayer: 'player1',
    bonusUsed: p.bonusUsed,
  });
  if (detected.length === 0) return;
  const attemptId = `daily:${p.dateKey}:${p.attemptKey ?? 1}`;
  void useMotifsStore
    .getState()
    .recordMatchMotifs(detected, attemptId, { levelId: p.puzzle.id, mode: 'daily' });
}

function buildDefeatOutcome(
  p: DailyEndEffectParams,
  nextStorage: DailyStorageData,
): DailyOutcomeSummary {
  return {
    isVictory: false,
    stars: 0,
    moves: p.movesCount,
    optimum: p.puzzle.optimum,
    attempts: Math.max(1, getTodayAttemptCount(nextStorage, p.dateKey)),
    totalTimeMs: nextStorage.activeAttemptElapsedMs,
    streak: nextStorage.currentStreak,
    coinsEarned: 0,
    stonesEarned: 0,
    freezeEarned: false,
    streakChest: null,
    isFirstCompletionToday: false,
    families: p.puzzle.families,
    hintUsed: Boolean(p.hintUsed),
  };
}

function handleGameOverTransition(p: DailyEndEffectParams): void {
  p.handledEndRef.current = true;
  recordDailyMotifs(p);
  if (p.endResult.isVictory) {
    p.startIllumination(true);
    void finalizeDailyVictory({
      dateKey: p.dateKey,
      puzzle: p.puzzle,
      moves: p.movesCount,
      latestStorage: p.storage,
      attemptElapsedMs: p.gameState?.elapsedMs ?? 0,
      hintUsed: p.hintUsed,
      onSolveRateLoaded: p.setSolveRatePct,
      onLeaderboardLoaded: p.setLeaderboard,
    }).then((res) => {
      p.setStorage(res.nextData);
      p.setOutcome(res.summary);
    });
    return;
  }
  p.onDefeat?.();
  const nextStorage = recordDailyAttemptElapsed(p.storage, p.dateKey, p.gameState?.elapsedMs ?? 0);
  if (nextStorage !== p.storage) {
    p.setStorage(nextStorage);
    void getDailyStorage().save(nextStorage);
  }
  p.startIllumination(false);
  p.setOutcome(buildDefeatOutcome(p, nextStorage));
}

export function useDailyEndEffect(p: DailyEndEffectParams): void {
  useEffect(() => {
    if (!p.endResult.isGameOver || p.handledEndRef.current) return;
    handleGameOverTransition(p);
  }, [p]);
}
