import { useEffect, useRef } from 'react';
import { detectMotifs } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { GameSessionReturn } from '../../board/index.js';
import { useMotifsStore } from '../../motifs/index.js';

export function useSalonMotifRecording(
  session: GameSessionReturn,
  gameKey: number,
  isOver: boolean,
): void {
  const recordedKeyRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isOver || !isFeatureEnabled('motifs') || recordedKeyRef.current === gameKey) return;
    recordedKeyRef.current = gameKey;
    const detected = detectMotifs(session.history, session.state, {
      localPlayer: 'player1',
      bonusUsed: session.bonusState.bonusUsed,
    });
    if (detected.length === 0) return;
    void useMotifsStore
      .getState()
      .recordMatchMotifs(detected, `salon:${gameKey}:${session.state.movesCount}`, {
        mode: 'salon',
      });
  }, [isOver, gameKey, session.history, session.state, session.bonusState.bonusUsed]);
}
