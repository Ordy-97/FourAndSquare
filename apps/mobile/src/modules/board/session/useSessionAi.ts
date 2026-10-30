import { useCallback, useRef, type MutableRefObject } from 'react';
import type { AiProfileKey, AiStyle, GameState, Point } from '@fourandsquare/game-core';
import { createAi } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { computeAiDelay, type TimerRefs } from './sessionTimers.js';

interface SessionAiParams {
  readonly vsAi: boolean;
  readonly aiLevel: AiProfileKey | number;
  readonly aiStyle?: AiStyle;
  readonly defenseMalus?: number;
  readonly attackDelta?: number;
  readonly defenseDelta?: number;
  readonly stateRef: MutableRefObject<GameState>;
  readonly statusRef: MutableRefObject<SessionStatus>;
  readonly timerRefs: TimerRefs;
  readonly lastExtraTurnRef: MutableRefObject<boolean>;
  readonly ports: GameSessionPorts;
  readonly handleMove: (point: Point) => void;
  readonly setAiThinking: (thinking: boolean) => void;
}

function runAiMove(params: SessionAiParams): void {
  const {
    aiLevel,
    aiStyle = 'balanced',
    defenseMalus,
    attackDelta,
    defenseDelta,
    ports,
    stateRef,
    statusRef,
    handleMove,
    setAiThinking,
  } = params;
  if (statusRef.current !== 'playing' || stateRef.current.activePlayer !== 'player2') {
    setAiThinking(false);
    return;
  }
  const ai = createAi(aiLevel, ports.random, aiStyle);
  const options =
    attackDelta !== undefined || defenseDelta !== undefined || defenseMalus !== undefined
      ? { attackDelta, defenseDelta, defenseMalus }
      : undefined;
  const move = ai.chooseMove(stateRef.current, options);
  setAiThinking(false);
  if (move) handleMove(move);
}

export function useSessionAi(params: SessionAiParams) {
  const paramsRef = useRef(params);
  paramsRef.current = params;

  return useCallback(() => {
    const p = paramsRef.current;
    if (!p.vsAi || p.statusRef.current !== 'playing' || p.stateRef.current.endResult.isGameOver)
      return;
    if (p.stateRef.current.activePlayer !== 'player2') return;

    p.setAiThinking(true);
    const delay = computeAiDelay(p.lastExtraTurnRef.current, p.ports.random);
    p.timerRefs.aiTimerRef.current = p.ports.scheduler.setTimeout(() => {
      p.timerRefs.aiTimerRef.current = null;
      runAiMove(p);
    }, delay);
  }, []);
}
