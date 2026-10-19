import { useMemo } from 'react';
import type { LevelConfigInput } from '@fourandsquare/game-core';
import { useSettingsStore } from '../../settings/index.js';
import { CHRONO_DEFAULT_SECONDS } from '../config/index.js';
import { useGameSession } from '../session/index.js';
import { usePlaygroundEffects } from './usePlaygroundEffects.js';
import { usePlaygroundToggles } from './usePlaygroundToggles.js';

function isBonusScenario(): boolean {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return false;
  return (
    window.location.search.includes('scenario=bonus') ||
    window.location.hash.includes('scenario=bonus')
  );
}

export function usePlaygroundGame() {
  const toggles = usePlaygroundToggles();
  const { soundEnabled, hapticsEnabled, toggleSound, toggleHaptics } = useSettingsStore();
  const { animations, effectsHandler } = usePlaygroundEffects();

  const gameConfig: LevelConfigInput = useMemo(() => {
    const isBonus = isBonusScenario();
    return {
      nbRow: toggles.size,
      nbCol: toggles.size,
      mode: toggles.isFat ? 'fat' : toggles.isChrono ? 'chronoTurn' : 'normal',
      preList: isBonus
        ? [
            { point: { row: 0, col: 0 }, player: 'player1' },
            { point: { row: 0, col: 1 }, player: 'player1' },
            { point: { row: 1, col: 0 }, player: 'player1' },
          ]
        : [],
    };
  }, [toggles.size, toggles.isFat, toggles.isChrono]);

  const session = useGameSession(gameConfig, {
    vsAi: toggles.vsAi,
    aiLevel: toggles.aiLevel,
    chronoSeconds: CHRONO_DEFAULT_SECONDS,
    onEvent: effectsHandler,
  });

  return {
    ...toggles,
    soundEnabled,
    hapticsEnabled,
    animations,
    session,
    turnDurationMs: CHRONO_DEFAULT_SECONDS * 1000,
    toggleSound,
    toggleHaptics,
    handleReset: session.restart,
  };
}
