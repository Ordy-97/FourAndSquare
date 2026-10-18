import { useCallback, useEffect } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { clearSessionTimers, type TimerRefs } from './sessionTimers.js';
import { useAppVisibility } from './useAppVisibility.js';

interface SessionLifecycleParams {
  readonly status: SessionStatus;
  readonly state: GameState;
  readonly vsAi: boolean;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
  readonly timerRefs: TimerRefs;
  readonly ports: GameSessionPorts;
  readonly scheduleAi: () => void;
  readonly handleSkip: () => void;
  readonly setStatus: (fn: (s: SessionStatus) => SessionStatus) => void;
}

export function useSessionLifecycle(params: SessionLifecycleParams): void {
  const {
    status,
    state,
    vsAi,
    isChrono,
    turnDurationMs,
    timerRefs,
    ports,
    scheduleAi,
    handleSkip,
    setStatus,
  } = params;

  useEffect(() => {
    clearSessionTimers(timerRefs, ports.scheduler);
    if (status === 'playing' && !state.endResult.isGameOver) {
      if (vsAi && state.activePlayer === 'player2') scheduleAi();
      if (isChrono)
        timerRefs.chronoTimerRef.current = ports.scheduler.setTimeout(handleSkip, turnDurationMs);
    }
    return () => clearSessionTimers(timerRefs, ports.scheduler);
  }, [
    handleSkip,
    isChrono,
    ports.scheduler,
    scheduleAi,
    state,
    status,
    timerRefs,
    turnDurationMs,
    vsAi,
  ]);

  useAppVisibility({
    onPause: useCallback(() => {
      setStatus((s) => (s === 'playing' ? 'paused' : s));
      clearSessionTimers(timerRefs, ports.scheduler);
    }, [ports.scheduler, setStatus, timerRefs]),
    onResume: useCallback(() => setStatus((s) => (s === 'paused' ? 'playing' : s)), [setStatus]),
  });
}
