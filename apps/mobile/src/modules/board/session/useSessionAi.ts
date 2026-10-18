import { useCallback, type MutableRefObject } from 'react';
import type { AiProfileKey, GameState, Point } from '@fourandsquare/game-core';
import { createAi } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { computeAiDelay, type TimerRefs } from './sessionTimers.js';

interface SessionAiParams {
  readonly vsAi: boolean;
  readonly aiLevel: AiProfileKey;
  readonly stateRef: MutableRefObject<GameState>;
  readonly statusRef: MutableRefObject<SessionStatus>;
  readonly timerRefs: TimerRefs;
  readonly lastExtraTurnRef: MutableRefObject<boolean>;
  readonly ports: GameSessionPorts;
  readonly handleMove: (point: Point) => void;
  readonly setAiThinking: (thinking: boolean) => void;
}

function runAiMove(params: SessionAiParams): void {
  const { aiLevel, ports, stateRef, statusRef, handleMove, setAiThinking } = params;
  if (statusRef.current !== 'playing' || stateRef.current.activePlayer !== 'player2') {
    setAiThinking(false);
    return;
  }
  const ai = createAi(aiLevel, ports.random);
  const move = ai.chooseMove(stateRef.current);
  setAiThinking(false);
  if (move) handleMove(move);
}

export function useSessionAi(params: SessionAiParams) {
  const { vsAi, stateRef, statusRef, timerRefs, lastExtraTurnRef, ports, setAiThinking } = params;

  return useCallback(() => {
    if (!vsAi || statusRef.current !== 'playing' || stateRef.current.endResult.isGameOver) return;
    if (stateRef.current.activePlayer !== 'player2') return;

    setAiThinking(true);
    const delay = computeAiDelay(lastExtraTurnRef.current, ports.random);
    timerRefs.aiTimerRef.current = ports.scheduler.setTimeout(() => {
      timerRefs.aiTimerRef.current = null;
      runAiMove(params);
    }, delay);
  }, [
    params,
    vsAi,
    statusRef,
    stateRef,
    setAiThinking,
    lastExtraTurnRef,
    ports,
    timerRefs.aiTimerRef,
  ]);
}
