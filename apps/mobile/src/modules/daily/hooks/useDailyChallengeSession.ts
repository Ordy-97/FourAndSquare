import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useRegisterBackHandler } from '../../../shared/navigation/index.js';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import { DAILY_HINT_AFTER_FAILED_ATTEMPTS } from '../config/dailyConfig.js';
import { buildDailyAdventureLevel } from '../services/dailyLevelAdapter.js';
import { useDailyEndEffect } from './useDailyEndEffect.js';
import { useDailyEffects, useDailyHandlers, useDailyMountAnalytics } from './useDailyHandlers.js';
import { useDailyIllumination } from './useDailyIllumination.js';
import { useDailyCoreState, type DailySessionInput } from './useDailySessionState.js';

export type { DailySessionInput };

function useDailyLifecycleHooks(p: {
  readonly input: DailySessionInput;
  readonly stateBag: ReturnType<typeof useDailyCoreState>;
  readonly session: ReturnType<typeof useGameSession>;
  readonly seq: ReturnType<typeof useDailyIllumination>;
  readonly goBack: () => void;
}) {
  const { input, stateBag, session, seq, goBack } = p;
  useRegisterBackHandler('daily-challenge', () => {
    goBack();
    return true;
  });
  useDailyMountAnalytics(input.dateKey, input.puzzle.id, input.initialStorage);
  const onDefeat = useCallback(() => stateBag.setFailedAttempts((n) => n + 1), [stateBag]);
  useDailyEndEffect({
    endResult: session.state.endResult,
    gameState: session.state,
    history: session.history,
    bonusUsed: session.bonusState.bonusUsed,
    ...stateBag,
    movesCount: session.state.movesCount,
    dateKey: input.dateKey,
    puzzle: input.puzzle,
    startIllumination: seq.start,
    onDefeat,
  });
  return useDailyHandlers({
    dateKey: input.dateKey,
    puzzle: input.puzzle,
    seq,
    ...stateBag,
    getElapsedMs: () => session.state.elapsedMs ?? 0,
    playPoint: session.play,
    restartSession: session.restart,
  });
}

export function useDailyChallengeSession(input: DailySessionInput) {
  const navigate = useNavigate();
  const level = useMemo(() => buildDailyAdventureLevel(input.puzzle), [input.puzzle]);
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
  const handlers = useDailyLifecycleHooks({ input, stateBag, session, seq, goBack });
  return {
    level,
    session,
    animations,
    goBack,
    ...handlers,
    illumination: seq.illumination,
    phase: seq.phase,
    isVictory: seq.isVictory,
    canShowHint: stateBag.failedAttempts >= DAILY_HINT_AFTER_FAILED_ATTEMPTS,
    ...stateBag,
  };
}
