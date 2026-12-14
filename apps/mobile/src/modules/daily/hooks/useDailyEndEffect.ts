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
import { getTodayAttemptCount } from '../services/dailyStreakService.js';
import {
  finalizeDailyVictory,
  type DailyOutcomeSummary,
} from '../services/dailyVictoryProcessor.js';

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
  readonly handledEndRef: MutableRefObject<boolean>;
  readonly startIllumination: (victory: boolean) => void;
  readonly setStorage: (data: DailyStorageData) => void;
  readonly setOutcome: (outcome: DailyOutcomeSummary) => void;
  readonly setSolveRatePct: (pct: number | null) => void;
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
      onSolveRateLoaded: p.setSolveRatePct,
    }).then((res) => {
      p.setStorage(res.nextData);
      p.setOutcome(res.summary);
    });
    return;
  }
  p.startIllumination(false);
  p.setOutcome({
    isVictory: false,
    stars: 0,
    moves: p.movesCount,
    optimum: p.puzzle.optimum,
    attempts: Math.max(1, getTodayAttemptCount(p.storage, p.dateKey)),
    streak: p.storage.currentStreak,
    coinsEarned: 0,
    stonesEarned: 0,
    freezeEarned: false,
    streakChest: null,
    isFirstCompletionToday: false,
  });
}

export function useDailyEndEffect(p: DailyEndEffectParams): void {
  useEffect(() => {
    if (!p.endResult.isGameOver || p.handledEndRef.current) return;
    handleGameOverTransition(p);
  }, [p]);
}
