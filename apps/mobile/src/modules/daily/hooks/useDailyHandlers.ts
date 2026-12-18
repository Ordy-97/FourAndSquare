import { useCallback, useEffect, useMemo } from 'react';
import type { Point } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { createEffectsHandler, getBoardAudio, useAnimationEngine } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { DailyStorageData } from '../model/schema.js';
import { recordDailyAttempt, recordDailyAttemptElapsed } from '../services/dailyStreakService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { getDailyStorage } from '../storage/dailyStorage.js';
import type { useDailyIllumination } from './useDailyIllumination.js';

export function useDailyEffects(
  addAnimation: ReturnType<typeof useAnimationEngine>['addAnimation'],
) {
  const audio = useMemo(() => getBoardAudio(), []);
  return useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics: capacitorHapticsPort,
        triggerAnimation: addAnimation,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, addAnimation],
  );
}

export function useDailyMountAnalytics(
  dateKey: string,
  puzzleId: string,
  initialStorage: DailyStorageData,
) {
  useEffect(() => {
    void getDailyStorage().save(recordDailyAttempt(initialStorage, dateKey));
    analyticsService.track({ eventName: 'daily_viewed', properties: { date: dateKey } });
    analyticsService.track({
      eventName: 'daily_started',
      properties: { date: dateKey, puzzle_id: puzzleId },
    });
  }, [dateKey, puzzleId, initialStorage]);
}

export interface DailyHandlersDeps {
  readonly dateKey: string;
  readonly seq: ReturnType<typeof useDailyIllumination>;
  readonly showCoachIntro: boolean;
  readonly setShowCoachIntro: (v: boolean) => void;
  readonly setStorage: (fn: (prev: DailyStorageData) => DailyStorageData) => void;
  readonly setOutcome: (o: DailyOutcomeSummary | null) => void;
  readonly setAttemptKey: (fn: (n: number) => number) => void;
  readonly handledEndRef: { current: boolean };
  readonly getElapsedMs: () => number;
  readonly playPoint: (pt: Point) => void;
  readonly restartSession: () => void;
}

export function useDailyHandlers(deps: DailyHandlersDeps) {
  const handlePlay = useCallback(
    (point: Point) => {
      if (deps.seq.phase !== 'playing') return;
      if (deps.showCoachIntro) {
        deps.setShowCoachIntro(false);
        deps.setStorage((prev) => {
          const next = { ...prev, hasSeenCoachIntro: true };
          void getDailyStorage().save(next);
          return next;
        });
      }
      deps.playPoint(point);
    },
    [deps],
  );

  const handleRestart = useCallback(() => {
    const midAttemptElapsed = deps.handledEndRef.current ? 0 : deps.getElapsedMs();
    deps.handledEndRef.current = false;
    deps.setOutcome(null);
    deps.seq.reset();
    deps.setAttemptKey((n) => n + 1);
    deps.setStorage((prev) => {
      const withTime = recordDailyAttemptElapsed(prev, deps.dateKey, midAttemptElapsed);
      const next = recordDailyAttempt(withTime, deps.dateKey);
      void getDailyStorage().save(next);
      return next;
    });
    deps.restartSession();
  }, [deps]);

  return { handlePlay, handleRestart };
}
