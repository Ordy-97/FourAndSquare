import { useEffect, type MutableRefObject } from 'react';
import type { DailyPuzzleEntry, GameEndResult } from '@fourandsquare/game-core';
import type { DailyStorageData } from '../model/schema.js';
import { getTodayAttemptCount } from '../services/dailyStreakService.js';
import {
  finalizeDailyVictory,
  type DailyOutcomeSummary,
} from '../services/dailyVictoryProcessor.js';

export interface DailyEndEffectParams {
  readonly endResult: GameEndResult;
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

function handleGameOverTransition(p: DailyEndEffectParams): void {
  p.handledEndRef.current = true;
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
