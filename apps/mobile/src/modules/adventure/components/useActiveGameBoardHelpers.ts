import { useMemo } from 'react';
import type {
  AdaptiveTuning,
  BonusId,
  GameState,
  TacticalMoveType,
} from '@fourandsquare/game-core';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { createEffectsHandler, getBoardAudio, type BoardAnimation } from '../../board/index.js';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import type { AdventureLevel } from '../model/types.js';
import { useBonusEquipmentStore } from '../services/bonusEquipmentStore.js';
import type { usePreSessionOnboarding } from './useActiveBoardOnboarding.js';

export interface UseActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptId?: string;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly onGameOver: (state: GameState, metrics?: OnboardingAttemptMetrics) => void;
  readonly isEntranceAnimating?: boolean;
}

export function useBoardEffects(
  addAnimation: (anim: BoardAnimation) => void,
  onTacticalMove: (type: TacticalMoveType) => void,
) {
  const audio = useMemo(() => getBoardAudio(), []);
  return useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics: capacitorHapticsPort,
        triggerAnimation: addAnimation,
        onTacticalMove,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, addAnimation, onTacticalMove],
  );
}

export function useEquippedBonuses(levelNumber: number) {
  const isShopUnlocked = useEconomyStore((s) => s.isShopUnlocked);
  const areBonusesEnabled = isShopUnlocked || levelNumber >= SHOP_UNLOCK_LEVEL;
  const storedBonuses = useBonusEquipmentStore((s) => s.equippedSlots);
  const equippedBonuses = useMemo(
    () => (areBonusesEnabled ? storedBonuses : ([null, null] as const)),
    [areBonusesEnabled, storedBonuses],
  );
  return { areBonusesEnabled, equippedBonuses };
}

export function buildSessionOpts(
  props: UseActiveGameBoardProps,
  equippedBonuses: readonly (BonusId | null)[],
  effectsHandler: ReturnType<typeof useBoardEffects>,
  pre: ReturnType<typeof usePreSessionOnboarding>,
) {
  return {
    vsAi: !props.level.config.only,
    aiLevel: props.level.config.iaLevel,
    aiStyle: props.level.config.aiStyle,
    controllers: {
      player1: 'human' as const,
      player2: props.level.config.only ? ('human' as const) : ('ai' as const),
    },
    equippedBonuses,
    defenseMalus: props.defenseMalus,
    attackDelta: props.adaptiveTuning?.attackDelta,
    defenseDelta: props.adaptiveTuning?.defenseDelta,
    tacticalFeedback: pre.tactical.tacticalFeedback,
    stageKey: pre.guided.stageKey,
    onEvent: effectsHandler,
  };
}

export function buildGuidedProgress(guided: ReturnType<typeof usePreSessionOnboarding>['guided']) {
  if (!guided.isGuided || guided.totalStages <= 1) return null;
  return {
    stageIndex: guided.stageIndex,
    totalStages: guided.totalStages,
    completed: guided.completedRecently,
  };
}
