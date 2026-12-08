import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DailyPuzzleEntry, Point } from '@fourandsquare/game-core';
import { useNavigate } from 'react-router';
import { analyticsService } from '../../../services/analyticsService.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { useRegisterBackHandler } from '../../../shared/navigation/index.js';
import {
  createEffectsHandler,
  getBoardAudio,
  useAnimationEngine,
  useGameSession,
} from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { DailyStorageData } from '../model/schema.js';
import { buildDailyAdventureLevel } from '../services/dailyLevelAdapter.js';
import { recordDailyAttempt } from '../services/dailyStreakService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { getDailyStorage } from '../storage/dailyStorage.js';
import { useDailyEndEffect } from './useDailyEndEffect.js';
import { useDailyIllumination } from './useDailyIllumination.js';

export interface DailySessionInput {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly initialStorage: DailyStorageData;
}

function useDailyEffects(addAnimation: ReturnType<typeof useAnimationEngine>['addAnimation']) {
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

function useDailyMountAnalytics(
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

interface DailyHandlersDeps {
  readonly dateKey: string;
  readonly seq: ReturnType<typeof useDailyIllumination>;
  readonly showCoachIntro: boolean;
  readonly setShowCoachIntro: (v: boolean) => void;
  readonly setStorage: (fn: (prev: DailyStorageData) => DailyStorageData) => void;
  readonly setOutcome: (o: DailyOutcomeSummary | null) => void;
  readonly setAttemptKey: (fn: (n: number) => number) => void;
  readonly handledEndRef: { current: boolean };
  readonly playPoint: (pt: Point) => void;
  readonly restartSession: () => void;
}

function useDailyHandlers(deps: DailyHandlersDeps) {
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
    deps.handledEndRef.current = false;
    deps.setOutcome(null);
    deps.seq.reset();
    deps.setAttemptKey((n) => n + 1);
    deps.setStorage((prev) => {
      const next = recordDailyAttempt(prev, deps.dateKey);
      void getDailyStorage().save(next);
      return next;
    });
    deps.restartSession();
  }, [deps]);
  return { handlePlay, handleRestart };
}

export function useDailyChallengeSession(input: DailySessionInput) {
  const { dateKey, puzzle } = input;
  const navigate = useNavigate();
  const level = useMemo(() => buildDailyAdventureLevel(puzzle), [puzzle]);
  const [storage, setStorage] = useState(() => recordDailyAttempt(input.initialStorage, dateKey));
  const [attemptKey, setAttemptKey] = useState(1);
  const [showCoachIntro, setShowCoachIntro] = useState(!input.initialStorage.hasSeenCoachIntro);
  const [outcome, setOutcome] = useState<DailyOutcomeSummary | null>(null);
  const [solveRatePct, setSolveRatePct] = useState<number | null>(null);
  const [, setTick] = useState(0);
  const handledEndRef = useRef(false);

  const { animations, addAnimation } = useAnimationEngine(() => setTick((n) => n + 1));
  const effects = useDailyEffects(addAnimation);
  const session = useGameSession(level.config, {
    vsAi: false,
    onEvent: effects,
    stageKey: attemptKey,
  });
  const seq = useDailyIllumination();

  useRegisterBackHandler(
    'daily-challenge',
    useCallback(() => {
      void navigate('/');
      return true;
    }, [navigate]),
  );
  useDailyMountAnalytics(dateKey, puzzle.id, input.initialStorage);
  useDailyEndEffect({
    endResult: session.state.endResult,
    movesCount: session.state.movesCount,
    dateKey,
    puzzle,
    storage,
    handledEndRef,
    startIllumination: seq.start,
    setStorage,
    setOutcome,
    setSolveRatePct,
  });

  const { handlePlay, handleRestart } = useDailyHandlers({
    dateKey,
    seq,
    showCoachIntro,
    setShowCoachIntro,
    setStorage,
    setOutcome,
    setAttemptKey,
    handledEndRef,
    playPoint: session.play,
    restartSession: session.restart,
  });
  const goBack = useCallback(() => {
    void navigate('/');
  }, [navigate]);

  return {
    level,
    session,
    animations,
    illumination: seq.illumination,
    phase: seq.phase,
    isVictory: seq.isVictory,
    showCoachIntro,
    outcome,
    solveRatePct,
    handlePlay,
    handleRestart,
    goBack,
  };
}
