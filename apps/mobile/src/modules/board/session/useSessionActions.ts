import { useCallback, type MutableRefObject } from 'react';
import type { LevelConfig, LevelConfigInput, GameState, Point } from '@fourandsquare/game-core';
import { createGame } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { clearSessionTimers, type TimerRefs } from './sessionTimers.js';

interface SessionActionParams {
  readonly config: LevelConfig | LevelConfigInput;
  readonly vsAi: boolean;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
  readonly status: SessionStatus;
  readonly state: GameState;
  readonly aiThinking: boolean;
  readonly timerRefs: TimerRefs;
  readonly ports: GameSessionPorts;
  readonly handleMove: (pt: Point) => void;
  readonly setState: (state: GameState) => void;
  readonly setStatus: (status: SessionStatus) => void;
  readonly setAiThinking: (thinking: boolean) => void;
  readonly setRemainingMs: (ms: number | null) => void;
  readonly lastExtraTurnRef: MutableRefObject<boolean>;
  readonly turnStartTimeRef: MutableRefObject<number>;
}

function usePlayAction(params: SessionActionParams) {
  const { status, state, aiThinking, vsAi, handleMove } = params;
  return useCallback(
    (pt: Point) => {
      if (status !== 'playing' || state.endResult.isGameOver || aiThinking) return;
      if (vsAi && state.activePlayer === 'player2') return;
      handleMove(pt);
    },
    [aiThinking, handleMove, state.activePlayer, state.endResult.isGameOver, status, vsAi],
  );
}

function useRestartAction(params: SessionActionParams) {
  const {
    config,
    isChrono,
    turnDurationMs,
    timerRefs,
    ports,
    setState,
    setStatus,
    setAiThinking,
    setRemainingMs,
    lastExtraTurnRef,
    turnStartTimeRef,
  } = params;

  return useCallback(() => {
    clearSessionTimers(timerRefs, ports.scheduler);
    lastExtraTurnRef.current = false;
    turnStartTimeRef.current = ports.clock.now();
    setState(createGame(config));
    setStatus('playing');
    setAiThinking(false);
    if (isChrono) setRemainingMs(turnDurationMs);
  }, [
    config,
    isChrono,
    ports.clock,
    ports.scheduler,
    setAiThinking,
    setRemainingMs,
    setState,
    setStatus,
    timerRefs,
    turnDurationMs,
    turnStartTimeRef,
    lastExtraTurnRef,
  ]);
}

export function useSessionActions(params: SessionActionParams) {
  const play = usePlayAction(params);
  const restart = useRestartAction(params);
  return { play, restart };
}
