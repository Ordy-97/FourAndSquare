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
): void {
  const gameOverTriggeredRef = useRef(false);
  useEffect(() => {
    if (!state.endResult.isGameOver) {
      gameOverTriggeredRef.current = false;
      return;
    }
    if (gameOverTriggeredRef.current) return;
    gameOverTriggeredRef.current = true;
    onGameOver(state);
  }, [state.endResult.isGameOver, state, onGameOver]);
}
