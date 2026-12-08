import { useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { clearSessionTimers, type TimerRefs } from './sessionTimers.js';
import { useAppVisibility } from './useAppVisibility.js';

interface SessionLifecycleParams {
  readonly status: SessionStatus;
  readonly state: GameState;
  readonly vsAi: boolean;
  readonly isChrono: boolean;
  readonly isPaused?: boolean;
  readonly turnDurationMs: number;
  readonly timerRefs: TimerRefs;
  readonly turnStartTimeRef: MutableRefObject<number>;
  readonly ports: GameSessionPorts;
  readonly scheduleAi: () => void;
  readonly handleSkip: () => void;
  readonly setStatus: (fn: (s: SessionStatus) => SessionStatus) => void;
}

function usePauseResumeReset(
  isPaused: boolean,
  turnStartTimeRef: MutableRefObject<number>,
  ports: GameSessionPorts,
): void {
  const wasPausedRef = useRef(isPaused);
  useEffect(() => {
    if (wasPausedRef.current && !isPaused) {
      turnStartTimeRef.current = ports.clock.now();
    }
    wasPausedRef.current = isPaused;
  }, [isPaused, ports.clock, turnStartTimeRef]);
}

export function useSessionLifecycle(params: SessionLifecycleParams): void {
  const { status, state, vsAi, isChrono, isPaused = false, turnDurationMs, timerRefs } = params;
  const { turnStartTimeRef, ports, scheduleAi, handleSkip, setStatus } = params;

  usePauseResumeReset(isPaused || status === 'paused', turnStartTimeRef, ports);

  useEffect(() => {
    clearSessionTimers(timerRefs, ports.scheduler);
    if (status === 'playing' && !isPaused && !state.endResult.isGameOver) {
      if (vsAi && state.activePlayer === 'player2') scheduleAi();
      if (isChrono) {
        timerRefs.chronoTimerRef.current = ports.scheduler.setTimeout(handleSkip, turnDurationMs);
      }
    }
    return () => clearSessionTimers(timerRefs, ports.scheduler);
  }, [
    handleSkip,
    isChrono,
    isPaused,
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
