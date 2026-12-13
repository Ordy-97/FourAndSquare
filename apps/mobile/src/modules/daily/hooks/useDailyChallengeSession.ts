import { useCallback, useMemo, useRef, useState } from 'react';
import type { DailyPuzzleEntry } from '@fourandsquare/game-core';
import { useNavigate } from 'react-router';
import { useRegisterBackHandler } from '../../../shared/navigation/index.js';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import type { DailyStorageData } from '../model/schema.js';
import { buildDailyAdventureLevel } from '../services/dailyLevelAdapter.js';
import { recordDailyAttempt } from '../services/dailyStreakService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { useDailyEndEffect } from './useDailyEndEffect.js';
import { useDailyEffects, useDailyHandlers, useDailyMountAnalytics } from './useDailyHandlers.js';
import { useDailyIllumination } from './useDailyIllumination.js';

export interface DailySessionInput {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly initialStorage: DailyStorageData;
}

function useDailyCoreState(input: DailySessionInput) {
  const [storage, setStorage] = useState(() =>
    recordDailyAttempt(input.initialStorage, input.dateKey),
  );
  const [attemptKey, setAttemptKey] = useState(1);
  const [showCoachIntro, setShowCoachIntro] = useState(!input.initialStorage.hasSeenCoachIntro);
  const [outcome, setOutcome] = useState<DailyOutcomeSummary | null>(null);
  const [solveRatePct, setSolveRatePct] = useState<number | null>(null);
  const handledEndRef = useRef(false);
  return {
    storage,
    setStorage,
    attemptKey,
    setAttemptKey,
    showCoachIntro,
    setShowCoachIntro,
    outcome,
    setOutcome,
    solveRatePct,
    setSolveRatePct,
    handledEndRef,
  };
}

function useDailyLifecycleHooks(params: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly initialStorage: DailyStorageData;
  readonly stateBag: ReturnType<typeof useDailyCoreState>;
  readonly session: ReturnType<typeof useGameSession>;
  readonly seq: ReturnType<typeof useDailyIllumination>;
  readonly goBack: () => void;
}) {
  const { dateKey, puzzle, initialStorage, stateBag, session, seq, goBack } = params;
  useRegisterBackHandler('daily-challenge', () => {
    goBack();
    return true;
  });
  useDailyMountAnalytics(dateKey, puzzle.id, initialStorage);
  useDailyEndEffect({
    endResult: session.state.endResult,
    gameState: session.state,
    history: session.history,
    bonusUsed: session.bonusState.bonusUsed,
    attemptKey: stateBag.attemptKey,
    movesCount: session.state.movesCount,
    dateKey,
    puzzle,
    storage: stateBag.storage,
    handledEndRef: stateBag.handledEndRef,
    startIllumination: seq.start,
    setStorage: stateBag.setStorage,
    setOutcome: stateBag.setOutcome,
    setSolveRatePct: stateBag.setSolveRatePct,
  });
  return useDailyHandlers({
    dateKey,
    seq,
    ...stateBag,
    playPoint: session.play,
    restartSession: session.restart,
  });
}

export function useDailyChallengeSession(input: DailySessionInput) {
  const { dateKey, puzzle } = input;
  const navigate = useNavigate();
  const level = useMemo(() => buildDailyAdventureLevel(puzzle), [puzzle]);
  const stateBag = useDailyCoreState(input);
  const [, setTick] = useState(0);
  const { animations, addAnimation } = useAnimationEngine(() => setTick((n) => n + 1));
  const session = useGameSession(level.config, {
    vsAi: false,
    onEvent: useDailyEffects(addAnimation),
    stageKey: stateBag.attemptKey,
  });
  const seq = useDailyIllumination();
  const goBack = useCallback(() => {
    void navigate('/');
  }, [navigate]);
  const { handlePlay, handleRestart } = useDailyLifecycleHooks({
    dateKey,
    puzzle,
    initialStorage: input.initialStorage,
    stateBag,
    session,
    seq,
    goBack,
  });

  return {
    level,
    session,
    animations,
    illumination: seq.illumination,
    phase: seq.phase,
    isVictory: seq.isVictory,
    showCoachIntro: stateBag.showCoachIntro,
    outcome: stateBag.outcome,
    solveRatePct: stateBag.solveRatePct,
    handlePlay,
    handleRestart,
    goBack,
  };
}
