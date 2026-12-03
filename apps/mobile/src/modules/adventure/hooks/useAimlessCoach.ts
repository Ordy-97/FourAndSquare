import { useCallback, useRef, useState } from 'react';
import { getHint, isProgressMove, type GameState, type Point } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { AIMLESS_DETECTION_CONFIG } from '../config/index.js';
import type { AdventureLevel } from '../model/types.js';
import { INITIAL_AIMLESS_STATE, recordAimlessEvaluation } from '../services/aimlessTracker.js';

function resolveAimlessHintPoint(gameState: GameState): Point | null {
  return (
    getHint(gameState, 'player1', 'complete')?.point ??
    getHint(gameState, 'player1', 'build')?.point ??
    getHint(gameState, 'player1', 'best')?.point ??
    null
  );
}

export function useAimlessCoach(level: AdventureLevel, gameState: GameState, aiThinking: boolean) {
  const isEnabledLevel = AIMLESS_DETECTION_CONFIG.aimlessLevels.includes(level.number);
  const trackerRef = useRef(INITIAL_AIMLESS_STATE);
  const [isTriggered, setIsTriggered] = useState(false);

  const evaluateHumanMove = useCallback(
    (stateBefore: GameState, move: Point): boolean => {
      const progress = isProgressMove(stateBefore, move, 'player1');
      if (!isEnabledLevel) return progress;
      const { nextState, justTriggered } = recordAimlessEvaluation(
        trackerRef.current,
        progress,
        AIMLESS_DETECTION_CONFIG.aimlessMovesThreshold,
      );
      trackerRef.current = nextState;
      setIsTriggered(nextState.isTriggered);
      if (justTriggered) {
        analyticsService.track({
          eventName: 'aimless_detected',
          properties: { levelId: level.id, count: nextState.consecutiveAimless },
        });
      }
      return progress;
    },
    [isEnabledLevel, level.id],
  );

  const isPlayerActive =
    !aiThinking && !gameState.endResult.isGameOver && gameState.activePlayer === 'player1';
  const canShow = isEnabledLevel && isTriggered && isPlayerActive;
  return {
    evaluateHumanMove,
    aimlessHintPoint: canShow ? resolveAimlessHintPoint(gameState) : null,
    aimlessBubbleKey: canShow ? 'adventure.tutorial.aimlessHint' : null,
  };
}
