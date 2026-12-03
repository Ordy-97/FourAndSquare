import {
  useCallback,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import type {
  BonusSessionState,
  GameState,
  MoveResult,
  PlayerId,
  Point,
} from '@fourandsquare/game-core';
import { applyMove, skipTurn } from '@fourandsquare/game-core';
import type {
  GameSessionEvent,
  GameSessionPorts,
  PlayerController,
  SessionStatus,
  TacticalFeedbackOptions,
} from './types.js';
import { clearSessionTimers, type TimerRefs } from './sessionTimers.js';
import { emitApplyMoveEvents, emitSkipTurnEvents } from './sessionEvents.js';

interface MoveHandlerParams {
  readonly stateRef: MutableRefObject<GameState>;
  readonly bonusStateRef: MutableRefObject<BonusSessionState>;
  readonly timerRefs: TimerRefs;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
  readonly ports: GameSessionPorts;
  readonly controllers: Record<PlayerId, PlayerController>;
  readonly tacticalFeedback?: TacticalFeedbackOptions;
  readonly onEvent?: (event: GameSessionEvent) => void;
  readonly setState: (state: GameState) => void;
  readonly setStatus: (status: SessionStatus) => void;
  readonly setRemainingMs: (ms: number | null) => void;
  readonly setIsBonusTurn?: (isBonus: boolean) => void;
  readonly setLastAiMove?: (pt: Point | null) => void;
  readonly setBonusState: Dispatch<SetStateAction<BonusSessionState>>;
  readonly lastExtraTurnRef: MutableRefObject<boolean>;
  readonly turnStartTimeRef: MutableRefObject<number>;
}

function finalizeMoveOutcome(params: MoveHandlerParams, res: MoveResult): void {
  params.turnStartTimeRef.current = params.ports.clock.now();
  if (params.isChrono) params.setRemainingMs(params.turnDurationMs);
  if (res.state.endResult.isGameOver) {
    params.setStatus('game_over');
    clearSessionTimers(params.timerRefs, params.ports.scheduler);
  }
}

function applyMoveAndAdvance(
  params: MoveHandlerParams,
  point: Point,
  history?: GameSessionEvent[],
): void {
  const { stateRef, bonusStateRef, ports, controllers, onEvent, turnStartTimeRef, setBonusState } =
    params;
  const cur = stateRef.current;
  const bonus = bonusStateRef.current;
  const isHuman = controllers[cur.activePlayer] === 'human';
  const delta = isHuman ? ports.clock.now() - turnStartTimeRef.current : 0;
  const elapsed = (cur.elapsedMs ?? 0) + delta;
  const res = applyMove(cur, point, elapsed, {
    replayActive: isHuman ? bonus.replayActive : false,
  });

  params.lastExtraTurnRef.current = res.extraTurn;
  params.setIsBonusTurn?.(res.extraTurn);
  const isAi = controllers[cur.activePlayer] === 'ai';
  params.setLastAiMove?.(isAi ? point : null);
  params.setState(res.state);

  setBonusState((prev) => ({
    ...prev,
    history: [...prev.history, cur],
    replayActive: res.replayConsumed ? false : prev.replayActive,
  }));

  emitApplyMoveEvents(
    { prev: cur, point, result: res, tacticalFeedback: params.tacticalFeedback },
    controllers,
    onEvent,
    history,
  );
  finalizeMoveOutcome(params, res);
}

function applySkipAndAdvance(params: MoveHandlerParams): void {
  const {
    stateRef,
    timerRefs,
    turnDurationMs,
    ports,
    controllers,
    onEvent,
    setState,
    setStatus,
    setRemainingMs,
    setIsBonusTurn,
    setBonusState,
    lastExtraTurnRef,
    turnStartTimeRef,
  } = params;

  const cur = stateRef.current;
  const nextState = skipTurn(cur, (cur.elapsedMs ?? 0) + turnDurationMs);
  lastExtraTurnRef.current = false;
  setIsBonusTurn?.(false);
  setState(nextState);
  setBonusState((prev) => ({ ...prev, history: [...prev.history, cur] }));
  emitSkipTurnEvents(nextState, controllers, onEvent);
  turnStartTimeRef.current = ports.clock.now();
  setRemainingMs(turnDurationMs);
  if (nextState.endResult.isGameOver) {
    setStatus('game_over');
    clearSessionTimers(timerRefs, ports.scheduler);
  }
}

export function useSessionMoveHandler(params: MoveHandlerParams) {
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const historyRef = useRef<GameSessionEvent[]>([]);

  const handleMove = useCallback(
    (point: Point) => applyMoveAndAdvance(paramsRef.current, point, historyRef.current),
    [],
  );
  const handleSkip = useCallback(() => {
    historyRef.current.length = 0;
    applySkipAndAdvance(paramsRef.current);
  }, []);
  return { handleMove, handleSkip };
}
