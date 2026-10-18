import { useCallback, type MutableRefObject } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { applyMove, skipTurn } from '@fourandsquare/game-core';
import type { GameSessionEvent, GameSessionPorts, SessionStatus } from './types.js';
import { clearSessionTimers, type TimerRefs } from './sessionTimers.js';
import { emitApplyMoveEvents, emitSkipTurnEvents } from './sessionEvents.js';

interface MoveHandlerParams {
  readonly stateRef: MutableRefObject<GameState>;
  readonly timerRefs: TimerRefs;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
  readonly ports: GameSessionPorts;
  readonly onEvent?: (event: GameSessionEvent) => void;
  readonly setState: (state: GameState) => void;
  readonly setStatus: (status: SessionStatus) => void;
  readonly setRemainingMs: (ms: number | null) => void;
  readonly lastExtraTurnRef: MutableRefObject<boolean>;
  readonly turnStartTimeRef: MutableRefObject<number>;
}

function applyMoveAndAdvance(params: MoveHandlerParams, point: Point): void {
  const {
    stateRef,
    timerRefs,
    isChrono,
    turnDurationMs,
    ports,
    onEvent,
    setState,
    setStatus,
    setRemainingMs,
    lastExtraTurnRef,
    turnStartTimeRef,
  } = params;

  const cur = stateRef.current;
  const elapsed = (cur.elapsedMs ?? 0) + (ports.clock.now() - turnStartTimeRef.current);
  const res = applyMove(cur, point, elapsed);
  lastExtraTurnRef.current = res.extraTurn;
  setState(res.state);
  emitApplyMoveEvents(cur, point, res, onEvent);
  turnStartTimeRef.current = ports.clock.now();
  if (isChrono) setRemainingMs(turnDurationMs);
  if (res.state.endResult.isGameOver) {
    setStatus('game_over');
    clearSessionTimers(timerRefs, ports.scheduler);
  }
}

function applySkipAndAdvance(params: MoveHandlerParams): void {
  const {
    stateRef,
    timerRefs,
    turnDurationMs,
    ports,
    onEvent,
    setState,
    setStatus,
    setRemainingMs,
    lastExtraTurnRef,
    turnStartTimeRef,
  } = params;

  const cur = stateRef.current;
  const nextState = skipTurn(cur, (cur.elapsedMs ?? 0) + turnDurationMs);
  lastExtraTurnRef.current = false;
  setState(nextState);
  emitSkipTurnEvents(nextState, onEvent);
  turnStartTimeRef.current = ports.clock.now();
  setRemainingMs(turnDurationMs);
  if (nextState.endResult.isGameOver) {
    setStatus('game_over');
    clearSessionTimers(timerRefs, ports.scheduler);
  }
}

export function useSessionMoveHandler(params: MoveHandlerParams) {
  const handleMove = useCallback((point: Point) => applyMoveAndAdvance(params, point), [params]);
  const handleSkip = useCallback(() => applySkipAndAdvance(params), [params]);
  return { handleMove, handleSkip };
}
