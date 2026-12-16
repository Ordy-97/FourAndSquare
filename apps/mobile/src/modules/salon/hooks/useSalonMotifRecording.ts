import { useEffect, useRef } from 'react';
import { detectMotifs } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { GameSessionReturn } from '../../board/index.js';
import { useLeagueStore } from '../../league/index.js';
import { useMotifsStore } from '../../motifs/index.js';

export function useSalonMotifRecording(
  session: GameSessionReturn,
  gameKey: number,
  isOver: boolean,
  isAiMatch = false,
): void {
  const recordedKeyRef = useRef<number | null>(null);
  const leagueKeyRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOver) return;
    if (
      isAiMatch &&
      session.state.endResult?.winner === 'player1' &&
      leagueKeyRef.current !== gameKey
    ) {
      leagueKeyRef.current = gameKey;
      void useLeagueStore.getState().recordAction('salon_ai_win', `salon:${gameKey}:${Date.now()}`);
    }
    if (!isFeatureEnabled('motifs') || recordedKeyRef.current === gameKey) return;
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
  }, [isOver, isAiMatch, gameKey, session.history, session.state, session.bonusState.bonusUsed]);
}
