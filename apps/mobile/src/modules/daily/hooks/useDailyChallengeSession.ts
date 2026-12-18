import { useCallback, useMemo, useRef, useState } from 'react';
import type { DailyPuzzleEntry } from '@fourandsquare/game-core';
import { useNavigate } from 'react-router';
import { useRegisterBackHandler } from '../../../shared/navigation/index.js';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import type { DailyStorageData } from '../model/schema.js';
import type { DailyLeaderboardResult } from '../services/dailyCommunityService.js';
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
  const [leaderboard, setLeaderboard] = useState<DailyLeaderboardResult | null>(null);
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
    leaderboard,
    setLeaderboard,
    handledEndRef,
  };
}

function useDailyLifecycleHooks(p: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly initialStorage: DailyStorageData;
  readonly stateBag: ReturnType<typeof useDailyCoreState>;
  readonly session: ReturnType<typeof useGameSession>;
  readonly seq: ReturnType<typeof useDailyIllumination>;
  readonly goBack: () => void;
}) {
  useRegisterBackHandler('daily-challenge', () => {
    p.goBack();
    return true;
  });
  useDailyMountAnalytics(p.dateKey, p.puzzle.id, p.initialStorage);
  useDailyEndEffect({
    endResult: p.session.state.endResult,
    gameState: p.session.state,
    history: p.session.history,
    bonusUsed: p.session.bonusState.bonusUsed,
    attemptKey: p.stateBag.attemptKey,
    movesCount: p.session.state.movesCount,
    dateKey: p.dateKey,
    puzzle: p.puzzle,
    storage: p.stateBag.storage,
    handledEndRef: p.stateBag.handledEndRef,
    startIllumination: p.seq.start,
    setStorage: p.stateBag.setStorage,
    setOutcome: p.stateBag.setOutcome,
    setSolveRatePct: p.stateBag.setSolveRatePct,
    setLeaderboard: p.stateBag.setLeaderboard,
  });
  return useDailyHandlers({
    dateKey: p.dateKey,
    seq: p.seq,
    ...p.stateBag,
    getElapsedMs: () => p.session.state.elapsedMs ?? 0,
    playPoint: p.session.play,
    restartSession: p.session.restart,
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
  const goBack = useCallback(() => void navigate('/'), [navigate]);
  const handlers = useDailyLifecycleHooks({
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
    goBack,
    ...handlers,
    illumination: seq.illumination,
    phase: seq.phase,
    isVictory: seq.isVictory,
    showCoachIntro: stateBag.showCoachIntro,
    outcome: stateBag.outcome,
    solveRatePct: stateBag.solveRatePct,
    leaderboard: stateBag.leaderboard,
  };
}
