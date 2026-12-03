import { useEffect, useRef } from 'react';
import type { GameEndReason } from '@fourandsquare/game-core';
import { registerDebugGameOverHandler, useGameSession } from '../../board/index.js';

type GameSessionState = ReturnType<typeof useGameSession>['state'];

export function useDebugGameOver(
  state: GameSessionState,
  onGameOver: (state: GameSessionState) => void,
) {
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    registerDebugGameOverHandler((isVictory, reason) => {
      onGameOver({
        ...state,
        endResult: {
          isGameOver: true,
          isVictory,
          reason:
            (reason as GameEndReason | undefined) ??
            (isVictory ? 'targetScoreReached' : 'opponentScored'),
        },
      });
    });
    return () => registerDebugGameOverHandler(null);
  }, [state, onGameOver]);
}

export function useGameOverEffect(
  state: GameSessionState,
  onGameOver: (state: GameSessionState) => void,
  canTrigger = true,
  stageKey?: string,
): void {
  const gameOverTriggeredRef = useRef(false);
  const syncedStageRef = useRef(stageKey);
  const awaitingResetRef = useRef(false);

  useEffect(() => {
    if (syncedStageRef.current !== stageKey) {
      syncedStageRef.current = stageKey;
      awaitingResetRef.current = state.endResult.isGameOver;
      gameOverTriggeredRef.current = false;
      return;
    }
    if (!state.endResult.isGameOver) {
      awaitingResetRef.current = false;
      gameOverTriggeredRef.current = false;
      return;
    }
    if (awaitingResetRef.current || !canTrigger || gameOverTriggeredRef.current) return;
    gameOverTriggeredRef.current = true;
    onGameOver(state);
  }, [state.endResult.isGameOver, canTrigger, stageKey, state, onGameOver]);
}
