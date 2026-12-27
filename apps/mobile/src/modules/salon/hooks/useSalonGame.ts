import { useEffect, useMemo, useRef, useState } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useGameSession } from '../../board/index.js';
import { useRewardsStore } from '../../rewards/index.js';
import { DEFAULT_CHRONO_SECONDS, type SalonConfig } from '../model/index.js';
import { buildSalonLevelConfig } from '../services/index.js';
import { useSalonActions } from './useSalonActions.js';
import { useSalonEffects } from './useSalonEffects.js';
import { useSalonModals } from './useSalonModals.js';
import { useSalonStorage } from './useSalonStorage.js';

function computeSalonChrono(config: SalonConfig) {
  const isChrono =
    (config.matchType === 'local' && config.localMode === 'chronoTurn') ||
    (config.matchType === 'ai' && config.aiChronoSeconds !== null);
  const seconds =
    config.matchType === 'local'
      ? config.chronoSeconds
      : (config.aiChronoSeconds ?? DEFAULT_CHRONO_SECONDS);
  return { isChrono, seconds };
}

function useSalonRewardsQuestEffect(gameKey: number, isOver: boolean, playerSquares: number): void {
  const lastTrackedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const matchKey = `salon:${gameKey}`;
    if (!isOver || !isFeatureEnabled('rewards') || lastTrackedKeyRef.current === matchKey) return;
    lastTrackedKeyRef.current = matchKey;
    const store = useRewardsStore.getState();
    void store.recordQuestEvent({ type: 'loungeOrFriendPlayed', eventId: matchKey });
    if (playerSquares > 0) {
      void store.recordQuestEvent({
        type: 'squaresFormed',
        eventId: `${matchKey}:sq`,
        count: playerSquares,
      });
    }
  }, [gameKey, isOver, playerSquares]);
}

export function useSalonGame() {
  const { config, updateConfig, isLoaded } = useSalonStorage();
  const modals = useSalonModals();
  const [gameKey, setGameKey] = useState(0);
  const { animations, effectsHandler } = useSalonEffects();
  const levelConfig = useMemo(() => buildSalonLevelConfig(config), [config]);
  const chrono = computeSalonChrono(config);
  const session = useGameSession(levelConfig, {
    vsAi: config.matchType === 'ai',
    aiLevel: config.aiLevel,
    chronoSeconds: chrono.seconds,
    tacticalFeedback: { block: true, fork: true },
    onEvent: effectsHandler,
  });
  const actions = useSalonActions(session, modals, updateConfig, setGameKey);
  useSalonRewardsQuestEffect(
    gameKey,
    session.state.endResult.isGameOver,
    session.state.scores.player1,
  );

  return {
    ...modals,
    ...actions,
    config,
    isLoaded,
    isChrono: chrono.isChrono,
    levelConfig,
    session,
    animations,
    gameKey,
    handleBackToSetup: () => modals.setView('setup'),
  };
}
