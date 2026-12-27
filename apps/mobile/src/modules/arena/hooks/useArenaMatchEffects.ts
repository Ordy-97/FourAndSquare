import { useCallback, useMemo, useState } from 'react';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { createEffectsHandler, getBoardAudio, useAnimationEngine } from '../../board/index.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { useRewardsStore } from '../../rewards/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession } from '../storage/arenaStorage.js';

export function emitArenaRoomEffects(
  prev: ArenaRoom,
  next: ArenaRoom,
  handler: ReturnType<typeof createEffectsHandler>,
): void {
  const prevCells = prev.gameState.cells;
  const nextCells = next.gameState.cells;
  nextCells.forEach((row, r) => {
    row.forEach((val, c) => {
      if ((val === 'player1' || val === 'player2') && prevCells[r]?.[c] !== val) {
        handler({
          type: 'stonePlaced',
          player: val,
          controller: 'human',
          point: { row: r, col: c },
        });
      }
    });
  });
  const newSquares = next.gameState.completedSquares.slice(prev.gameState.completedSquares.length);
  newSquares.forEach((sq, idx) => {
    handler({
      type: 'squareFormed',
      player: sq.completedBy,
      controller: 'human',
      square: sq,
      comboCount: idx + 1,
    });
  });
  if (newSquares.length > 0 && next.status === 'playing') {
    handler({ type: 'bonusTurn', player: next.activePlayer, controller: 'human' });
  }
}

export async function syncArenaWalletOnUpdate(
  prev: ArenaRoom | null,
  next: ArenaRoom,
  updatedPlayer?: ArenaPlayerProfile | null,
): Promise<void> {
  if (updatedPlayer) {
    await useEconomyStore.getState().syncArenaWallet(updatedPlayer.coins, updatedPlayer.xp);
    return;
  }
  if (next.status === 'finished' && prev?.status !== 'finished') {
    if (isFeatureEnabled('rewards')) {
      const store = useRewardsStore.getState();
      void store.recordQuestEvent({ type: 'loungeOrFriendPlayed', eventId: `arena:${next.id}` });
      const localSquares = next.gameState.scores.player1;
      if (localSquares > 0) {
        void store.recordQuestEvent({
          type: 'squaresFormed',
          eventId: `arena:${next.id}:sq`,
          count: localSquares,
        });
      }
    }
    const s = await loadArenaSession();
    if (!s.sessionToken) return;
    const p = await resolveArenaTransport().getProfile(s.sessionToken);
    await useEconomyStore.getState().syncArenaWallet(p.player.coins, p.player.xp);
  }
}

export function useArenaBoardEffects() {
  const [, setTick] = useState(0);
  const triggerRender = useCallback(() => setTick((t) => t + 1), []);
  const { animations, addAnimation } = useAnimationEngine(triggerRender);
  const audio = useMemo(() => getBoardAudio(), []);

  const effectsHandler = useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics: capacitorHapticsPort,
        triggerAnimation: addAnimation,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [addAnimation, audio],
  );

  return { animations, effectsHandler, addAnimation };
}
