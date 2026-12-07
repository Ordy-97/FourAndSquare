import { useCallback, useMemo } from 'react';
import type {
  AdaptiveTuning,
  BonusId,
  GameState,
  Point,
  TacticalMoveType,
} from '@fourandsquare/game-core';
import { i18n } from '../../../shared/i18n/index.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { createEffectsHandler, getBoardAudio, type BoardAnimation } from '../../board/index.js';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { REACTION_DISPLAY_MS } from '../config/reactionConfig.js';
import { useInGameReactions } from '../hooks/useInGameReactions.js';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import type { SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { useBonusEquipmentStore } from '../services/bonusEquipmentStore.js';
import type { ActiveReaction } from '../services/reactionQueue.js';
import type { usePreSessionOnboarding } from './useActiveBoardOnboarding.js';

export interface UseActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptId?: string;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly onGameOver: (state: GameState, metrics?: OnboardingAttemptMetrics) => void;
  readonly isEntranceAnimating?: boolean;
  readonly showAbandonDialog?: boolean;
  readonly isObjectiveModalOpen?: boolean;
  readonly sequencePhase?: SequencePhase;
  readonly playResult?: ApplyLevelResultOutput | null;
}

export function useAdventureBoardReactions(
  level: AdventureLevel,
  addAnimation: (anim: BoardAnimation) => void,
  onTacticalMove: (type: TacticalMoveType) => void,
) {
  const triggerCanvas = useCallback(
    (reaction: ActiveReaction) => {
      const text = reaction.params ? i18n.t(reaction.key, reaction.params) : i18n.t(reaction.key);
      const point = reaction.point ?? {
        row: Math.floor(level.config.nbRow / 2),
        col: Math.floor(level.config.nbCol / 2),
      };
      addAnimation({
        type: 'reaction_label',
        point,
        text,
        kind: reaction.kind,
        tone: reaction.tone,
        startMs: Date.now(),
        durationMs: REACTION_DISPLAY_MS,
      });
    },
    [addAnimation, level.config.nbRow, level.config.nbCol],
  );
  const reactions = useInGameReactions(level.id, triggerCanvas);
  const handleTactical = useCallback(
    (type: TacticalMoveType, point: Point) => {
      onTacticalMove(type);
      reactions.onTacticalReaction(type, point);
    },
    [onTacticalMove, reactions],
  );
  return { handleTactical, onHumanMoveReaction: reactions.onHumanMoveReaction };
}

export function useBoardEffects(
  addAnimation: (anim: BoardAnimation) => void,
  onTacticalMove: (type: TacticalMoveType, point: Point) => void,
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
  deps: {
    readonly equippedBonuses: readonly (BonusId | null)[];
    readonly effectsHandler: ReturnType<typeof useBoardEffects>;
    readonly pre: ReturnType<typeof usePreSessionOnboarding>;
    readonly isPaused: boolean;
  },
) {
  return {
    vsAi: !props.level.config.only,
    aiLevel: props.level.config.iaLevel,
    aiStyle: props.level.config.aiStyle,
    controllers: {
      player1: 'human' as const,
      player2: props.level.config.only ? ('human' as const) : ('ai' as const),
    },
    equippedBonuses: deps.equippedBonuses,
    defenseMalus: props.defenseMalus,
    attackDelta: props.adaptiveTuning?.attackDelta,
    defenseDelta: props.adaptiveTuning?.defenseDelta,
    tacticalFeedback: deps.pre.tactical.tacticalFeedback,
    stageKey: deps.pre.guided.stageKey,
    onEvent: deps.effectsHandler,
    isPaused: deps.isPaused,
    chronoSeconds: props.level.config.turnTimer,
  };
}

export function isSessionGameplayPaused(
  props: UseActiveGameBoardProps,
  pre: ReturnType<typeof usePreSessionOnboarding>,
  newRule: { readonly isPending: boolean; readonly isOpen: boolean },
): boolean {
  return [
    props.isEntranceAnimating,
    pre.opponentIntro.isPending,
    pre.coachWelcome.isPending,
    pre.guided.isTransitioning,
    newRule.isPending,
    newRule.isOpen,
    props.showAbandonDialog,
    props.isObjectiveModalOpen,
  ].some(Boolean);
}

export function buildGuidedProgress(guided: ReturnType<typeof usePreSessionOnboarding>['guided']) {
  if (!guided.isGuided || guided.totalStages <= 1) return null;
  return {
    stageIndex: guided.stageIndex,
    totalStages: guided.totalStages,
    completed: guided.completedRecently,
  };
}
