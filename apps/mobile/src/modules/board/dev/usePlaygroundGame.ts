import { useMemo } from 'react';
import type { LevelConfigInput } from '@fourandsquare/game-core';
import { useSettingsStore } from '../../settings/index.js';
import { useGameSession } from '../session/index.js';
import { usePlaygroundEffects } from './usePlaygroundEffects.js';
import { usePlaygroundToggles } from './usePlaygroundToggles.js';

export function usePlaygroundGame() {
  const toggles = usePlaygroundToggles();
  const { soundEnabled, hapticsEnabled, toggleSound, toggleHaptics } = useSettingsStore();
  const { showBanner, animations, effectsHandler } = usePlaygroundEffects();

  const gameConfig: LevelConfigInput = useMemo(
    () => ({
      nbRow: toggles.size,
      nbCol: toggles.size,
      mode: toggles.isFat ? 'fat' : toggles.isChrono ? 'chronoTurn' : 'normal',
    }),
    [toggles.size, toggles.isFat, toggles.isChrono],
  );

  const session = useGameSession(gameConfig, {
    vsAi: toggles.vsAi,
    aiLevel: toggles.aiLevel,
    onEvent: effectsHandler,
  });

  return {
    ...toggles,
    showBanner,
    soundEnabled,
    hapticsEnabled,
    animations,
    session,
    toggleSound,
    toggleHaptics,
    handleReset: session.restart,
  };
}
