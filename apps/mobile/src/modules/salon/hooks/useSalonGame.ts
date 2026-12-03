import { useMemo, useState } from 'react';
import { useGameSession } from '../../board/index.js';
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
