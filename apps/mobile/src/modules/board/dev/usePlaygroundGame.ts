import { useMemo } from 'react';
import type { LevelConfigInput } from '@fourandsquare/game-core';
import { useSettingsStore } from '../../settings/index.js';
import { CHRONO_DEFAULT_SECONDS } from '../config/index.js';
import { useGameSession } from '../session/index.js';
import { getStackedScenarioDots } from './stackedScenario.js';
import { usePlaygroundEffects } from './usePlaygroundEffects.js';
import { usePlaygroundToggles } from './usePlaygroundToggles.js';

function isBonusScenario(): boolean {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return false;
  return (
    window.location.search.includes('scenario=bonus') ||
    window.location.hash.includes('scenario=bonus')
  );
}

function isStackedScenario(): boolean {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return false;
  return (
    window.location.search.includes('scenario=stacked') ||
    window.location.hash.includes('scenario=stacked')
  );
}

function resolveScenarioPreList(size: number) {
  if (isBonusScenario()) {
    return [
      { point: { row: 0, col: 0 }, player: 'player1' as const },
      { point: { row: 0, col: 1 }, player: 'player1' as const },
      { point: { row: 1, col: 0 }, player: 'player1' as const },
    ];
  }
  if (isStackedScenario()) {
    return [...getStackedScenarioDots(size)];
  }
  return undefined;
}

export function usePlaygroundGame() {
  const toggles = usePlaygroundToggles();
  const { soundEnabled, hapticsEnabled, toggleSound, toggleHaptics } = useSettingsStore();
  const { animations, effectsHandler } = usePlaygroundEffects();

  const gameConfig: LevelConfigInput = useMemo(
    () => ({
      nbRow: toggles.size,
      nbCol: toggles.size,
      mode: toggles.isFat ? 'fat' : toggles.isChrono ? 'chronoTurn' : 'normal',
      preList: resolveScenarioPreList(toggles.size),
    }),
    [toggles.size, toggles.isFat, toggles.isChrono],
  );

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
