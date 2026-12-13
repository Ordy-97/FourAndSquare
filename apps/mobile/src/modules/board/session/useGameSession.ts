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
import { useSessionBonusAction } from './useSessionBonusAction.js';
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
  const ports = useResolvedPorts(options.ports);
  const turnDurationMs = (options.chronoSeconds ?? CHRONO_DEFAULT_SECONDS) * 1000;
  const s = useSessionState(config, turnDurationMs, options.equippedBonuses, options.stageKey);
  const refs = useSessionRefs(s.state, s.status, s.bonusState, ports.clock.now());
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
    defenseMalus: options.defenseMalus,
    attackDelta: options.attackDelta,
    defenseDelta: options.defenseDelta,
    controllers,
    tacticalFeedback: options.tacticalFeedback,
    onEvent: options.onEvent,
    ports,
    turnDurationMs,
    equippedBonuses: options.equippedBonuses,
    isPaused: Boolean(options.isPaused),
    s,
    refs,
  };
}

function useSessionHandlers(
  ctx: ReturnType<typeof useSessionContext>,
  config: LevelConfig | LevelConfigInput,
) {
  const { s, refs, ports, turnDurationMs, vsAi, controllers, tacticalFeedback, onEvent, isPaused } =
    ctx;
  const moveCtx = { ...refs, ...s, turnDurationMs, ports, controllers, tacticalFeedback, onEvent };
  const { handleMove, handleSkip } = useSessionMoveHandler(moveCtx);
  const scheduleAi = useSessionAi({ ...ctx, ...refs, handleMove, setAiThinking: s.setAiThinking });
  useSessionLifecycle({
    ...s,
    vsAi,
    isPaused,
    turnDurationMs,
    timerRefs: refs.timerRefs,
    turnStartTimeRef: refs.turnStartTimeRef,
    ports,
    scheduleAi,
    handleSkip,
  });
  const { useBonus, revertLock } = useSessionBonusAction({
    ...refs,
    ...s,
    ports,
    isChrono: s.isChrono,
  });
  const actions = useSessionActions({
    config,
    vsAi,
    turnDurationMs,
    ...s,
    ...refs,
    ports,
    handleMove,
    equippedBonuses: ctx.equippedBonuses,
  });
  return { ...actions, useBonus, revertLock };
}

export function useGameSession(
  config: LevelConfig | LevelConfigInput,
  options: GameSessionOptions = {},
): GameSessionReturn {
  const ctx = useSessionContext(config, options);
  const { play, restart, useBonus, revertLock } = useSessionHandlers(ctx, config);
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
    bonusState: s.bonusState,
    history: s.bonusState.history,
    useBonus,
    revertLock,
  };
}
