import { useCallback, useState, type MutableRefObject } from 'react';
import { useNavigate } from 'react-router';
import type { GameState } from '@fourandsquare/game-core';
import { toEconomyData, useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { applyLevelResult } from '../services/applyLevelResult.js';
import { recordLevelResult } from '../storage/index.js';

function executeSurrender(
  attemptId: string,
  level: AdventureLevel,
  gameState: GameState,
  processedAttempts: Set<string>,
): void {
  const previousEconomy = toEconomyData(useEconomyStore.getState());
  const res = applyLevelResult({
    attemptId,
    levelNumber: level.number,
    levelConfig: level.config,
    consumesLife: level.consumesLife,
    movesCount: gameState.movesCount,
    isVictory: false,
    surrender: true,
    previousEconomy,
    processedAttempts,
  });
  if (!res.isDuplicate) {
    processedAttempts.add(attemptId);
    void useEconomyStore.getState().applyEconomyData(res.nextEconomy);
    void recordLevelResult(level.id, {
      isVictory: false,
      movesCount: gameState.movesCount,
      durationMs: gameState.elapsedMs ?? 0,
    });
  }
}

export function usePlayLoopAbandon(
  attemptId: string,
  level: AdventureLevel,
  processedAttempts: MutableRefObject<Set<string>>,
) {
  const navigate = useNavigate();
  const [showAbandonDialog, setShowAbandonDialog] = useState(false);

  const requestBack = useCallback(
    (isGameOver: boolean) => {
      if (isGameOver) {
        void navigate('/');
        return;
      }
      setShowAbandonDialog(true);
    },
    [navigate],
  );

  const confirmAbandon = useCallback(
    (gameState: GameState) => {
      executeSurrender(attemptId, level, gameState, processedAttempts.current);
      setShowAbandonDialog(false);
      void navigate('/');
    },
    [attemptId, level, navigate, processedAttempts],
  );

  return {
    showAbandonDialog,
    requestBack,
    confirmAbandon,
    cancelAbandon: () => setShowAbandonDialog(false),
  };
}
