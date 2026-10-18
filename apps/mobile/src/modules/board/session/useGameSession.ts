import { useMemo, useRef, useState } from 'react';
import type { LevelConfig, LevelConfigInput, GameState } from '@fourandsquare/game-core';
import { createGame } from '@fourandsquare/game-core';
import {
  cryptoRandomPort,
  systemClockPort,
  systemSchedulerPort,
} from '../../../shared/lib/ports/index.js';
import { CHRONO_DEFAULT_SECONDS } from '../config/index.js';
import type { TimerRefs } from './sessionTimers.js';
import type {
  GameSessionOptions,
  GameSessionPorts,
  GameSessionReturn,
  SessionStatus,
} from './types.js';
import { useSessionActions } from './useSessionActions.js';
import { useSessionAi } from './useSessionAi.js';
import { useSessionLifecycle } from './useSessionLifecycle.js';
import { useSessionMoveHandler } from './useSessionMoveHandler.js';

function useResolvedPorts(ports?: Partial<GameSessionPorts>): GameSessionPorts {
  return useMemo(
    () => ({
      clock: ports?.clock ?? systemClockPort,
      scheduler: ports?.scheduler ?? systemSchedulerPort,
      random: ports?.random ?? cryptoRandomPort,
    }),
    [ports],
  );
}

function useSessionState(config: LevelConfig | LevelConfigInput, turnDurationMs: number) {
  const [state, setState] = useState(() => createGame(config));
  const isChrono = state.config.mode === 'chronoTurn';
  const [status, setStatus] = useState<SessionStatus>('playing');
  const [aiThinking, setAiThinking] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(() =>
    isChrono ? turnDurationMs : null,
  );
  return {
    state,
    setState,
    status,
    setStatus,
    aiThinking,
    setAiThinking,
    remainingMs,
    setRemainingMs,
    isChrono,
  };
}

function useSessionRefs(state: GameState, status: SessionStatus, initialNow: number) {
  const stateRef = useRef(state);
  stateRef.current = state;
  const statusRef = useRef(status);
  statusRef.current = status;
  const timerRefs: TimerRefs = useMemo(
    () => ({ aiTimerRef: { current: null }, chronoTimerRef: { current: null } }),
    [],
  );
  const lastExtraTurnRef = useRef(false);
  const turnStartTimeRef = useRef(initialNow);
  return { stateRef, statusRef, timerRefs, lastExtraTurnRef, turnStartTimeRef };
}

function useSessionContext(config: LevelConfig | LevelConfigInput, options: GameSessionOptions) {
  const {
    vsAi = false,
    aiLevel = 'beginner',
    onEvent,
    chronoSeconds = CHRONO_DEFAULT_SECONDS,
  } = options;
  const ports = useResolvedPorts(options.ports);
  const turnDurationMs = chronoSeconds * 1000;
  const s = useSessionState(config, turnDurationMs);
  const refs = useSessionRefs(s.state, s.status, ports.clock.now());
  return { vsAi, aiLevel, onEvent, ports, turnDurationMs, s, refs };
}

function useSessionHandlers(
  ctx: ReturnType<typeof useSessionContext>,
  config: LevelConfig | LevelConfigInput,
) {
  const { s, refs, ports, turnDurationMs, vsAi, aiLevel, onEvent } = ctx;
  const { handleMove, handleSkip } = useSessionMoveHandler({
    ...refs,
    ...s,
    turnDurationMs,
    ports,
    onEvent,
  });
  const scheduleAi = useSessionAi({
    vsAi,
    aiLevel,
    ...refs,
    ports,
    handleMove,
    setAiThinking: s.setAiThinking,
  });
  useSessionLifecycle({
    ...s,
    vsAi,
    turnDurationMs,
    timerRefs: refs.timerRefs,
    ports,
    scheduleAi,
    handleSkip,
  });
  return useSessionActions({
    config,
    vsAi,
    turnDurationMs,
    ...s,
    ...refs,
    ports,
    handleMove,
  });
}

export function useGameSession(
  config: LevelConfig | LevelConfigInput,
  options: GameSessionOptions = {},
): GameSessionReturn {
  const ctx = useSessionContext(config, options);
  const { play, restart } = useSessionHandlers(ctx, config);
  const { s } = ctx;

  return {
    state: s.state,
    play,
    status: s.status,
    aiThinking: s.aiThinking,
    remainingMs: s.remainingMs,
    result: s.state.endResult,
    restart,
  };
}
