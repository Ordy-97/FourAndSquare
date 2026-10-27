import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { getHint } from '@fourandsquare/game-core';

interface UseAdaptiveSilentHintParams {
  readonly gameState: GameState;
  readonly hintAfterMs: number | null;
  readonly isEntranceAnimating?: boolean;
}

export function useAdaptiveSilentHint({
  gameState,
  hintAfterMs,
  isEntranceAnimating = false,
}: UseAdaptiveSilentHintParams) {
  const [silentHintPoint, setSilentHintPoint] = useState<Point | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const onUserInteraction = useCallback(() => {
    clearTimer();
    setSilentHintPoint(null);
  }, [clearTimer]);

  useEffect(() => {
    clearTimer();
    setSilentHintPoint(null);

    const isHumanTurn = gameState.activePlayer === 'player1';
    const canHint =
      hintAfterMs !== null &&
      hintAfterMs > 0 &&
      !isEntranceAnimating &&
      !gameState.endResult.isGameOver &&
      isHumanTurn;

    if (!canHint) return;

    timerRef.current = setTimeout(() => {
      const hint = getHint(gameState, 'player1', 'best');
      setSilentHintPoint(hint?.point ?? null);
    }, hintAfterMs);

    return clearTimer;
  }, [gameState, hintAfterMs, isEntranceAnimating, clearTimer]);

  return { silentHintPoint, onUserInteraction };
}
