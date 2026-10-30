import { useMemo } from 'react';
import type { LevelConfig, LevelConfigInput } from '@fourandsquare/game-core';
import {
  cryptoRandomPort,
  systemClockPort,
  systemSchedulerPort,
} from '../../../shared/lib/ports/index.js';
import { CHRONO_DEFAULT_SECONDS } from '../config/index.js';
import type { GameSessionOptions, GameSessionPorts, GameSessionReturn } from './types.js';
import { useSessionActions } from './useSessionActions.js';
import { useSessionAi } from './useSessionAi.js';
import { useSessionLifecycle } from './useSessionLifecycle.js';
import { useSessionMoveHandler } from './useSessionMoveHandler.js';
import { useSessionRefs, useSessionState } from './useSessionState.js';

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

function useSessionContext(config: LevelConfig | LevelConfigInput, options: GameSessionOptions) {
  const vsAi = options.vsAi ?? (config.only === false ? true : false);
  const aiLevel = options.aiLevel ?? config.iaLevel ?? 'beginner';
  const aiStyle = options.aiStyle ?? config.aiStyle ?? 'balanced';
  const {
    defenseMalus,
    attackDelta,
    defenseDelta,
    onEvent,
    chronoSeconds = CHRONO_DEFAULT_SECONDS,
  } = options;
  const ports = useResolvedPorts(options.ports);
  const turnDurationMs = chronoSeconds * 1000;
  const s = useSessionState(config, turnDurationMs);
  const refs = useSessionRefs(s.state, s.status, ports.clock.now());
  const controllers = useMemo(
    () => ({
      player1: options.controllers?.player1 ?? 'human',
      player2: options.controllers?.player2 ?? (vsAi ? 'ai' : 'human'),
    }),
    [options.controllers, vsAi],
  );
  return {
    vsAi,
    aiLevel,
    aiStyle,
    defenseMalus,
    attackDelta,
    defenseDelta,
    controllers,
    onEvent,
    ports,
    turnDurationMs,
    s,
    refs,
  };
}

function useSessionHandlers(
  ctx: ReturnType<typeof useSessionContext>,
  config: LevelConfig | LevelConfigInput,
) {
  const { s, refs, ports, turnDurationMs, vsAi, controllers, onEvent } = ctx;
  const moveCtx = { ...refs, ...s, turnDurationMs, ports, controllers, onEvent };
  const { handleMove, handleSkip } = useSessionMoveHandler(moveCtx);
  const scheduleAi = useSessionAi({
    ...ctx,
    ...refs,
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
  return useSessionActions({ config, vsAi, turnDurationMs, ...s, ...refs, ports, handleMove });
}

export function useGameSession(
  config: LevelConfig | LevelConfigInput,
  options: GameSessionOptions = {},
): GameSessionReturn {
  const ctx = useSessionContext(config, options);
  const { play, restart } = useSessionHandlers(ctx, config);
  const { s, controllers } = ctx;

  return {
    state: s.state,
    play,
    status: s.status,
    aiThinking: s.aiThinking,
    remainingMs: s.remainingMs,
    result: s.state.endResult,
    restart,
    isBonusTurn: s.isBonusTurn,
    controllers,
    lastAiMove: s.lastAiMove,
  };
}
