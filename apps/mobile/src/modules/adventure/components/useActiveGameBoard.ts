import { useCallback, useMemo, useState } from 'react';
import type {
  AdaptiveTuning,
  BonusId,
  GameState,
  Point,
  TacticalMoveType,
} from '@fourandsquare/game-core';
import { applyMove } from '@fourandsquare/game-core';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import {
  createEffectsHandler,
  getBoardAudio,
  useAnimationEngine,
  useGameSession,
  type BoardAnimation,
} from '../../board/index.js';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import type { AdventureLevel } from '../model/types.js';
import { useBonusEquipmentStore } from '../services/bonusEquipmentStore.js';
import {
  clearInteractiveCoach,
  evaluateAndTrackMove,
  usePostSessionOnboarding,
  usePreSessionOnboarding,
} from './useActiveBoardOnboarding.js';
import { useActiveGameBoardBonuses } from './useActiveGameBoardBonuses.js';
import { useDebugGameOver, useGameOverEffect } from './useActiveGameBoardGameOver.js';

interface UseActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptId?: string;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly onGameOver: (state: GameState, metrics?: OnboardingAttemptMetrics) => void;
  readonly isEntranceAnimating?: boolean;
}

function useBoardEffects(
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

function useBoardPlayHandler(
  session: ReturnType<typeof useGameSession>,
  bonuses: ReturnType<typeof useActiveGameBoardBonuses>,
  pre: ReturnType<typeof usePreSessionOnboarding>,
  post: ReturnType<typeof usePostSessionOnboarding>,
) {
  return useCallback(
    (point: Point) => {
      if (bonuses.isLockSelecting) {
        bonuses.setPendingLockPoint(point);
        return;
      }
      bonuses.clearHint();
      clearInteractiveCoach(post, pre.tactical.clearTacticalBubble);
      if (!pre.guided.validateTap(point)) return;

      const stateBefore = session.state;
      const res = applyMove(stateBefore, point);
      post.coach.handleMovePlayed({
        move: point,
        stateBefore,
        newSquares: res.newSquares,
        isHuman: true,
      });
      evaluateAndTrackMove({
        pre,
        post,
        stateBefore,
        newSquaresCount: res.newSquares.length,
        point,
      });
      session.play(point);
    },
    [bonuses, pre, post, session],
  );
}

function useEquippedBonuses(levelNumber: number) {
  const isShopUnlocked = useEconomyStore((s) => s.isShopUnlocked);
  const areBonusesEnabled = isShopUnlocked || levelNumber >= SHOP_UNLOCK_LEVEL;
  const storedBonuses = useBonusEquipmentStore((s) => s.equippedSlots);
  const equippedBonuses = useMemo(
    () => (areBonusesEnabled ? storedBonuses : ([null, null] as const)),
    [areBonusesEnabled, storedBonuses],
  );
  return { areBonusesEnabled, equippedBonuses };
}

function buildSessionOpts(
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

export function useActiveGameBoard(props: UseActiveGameBoardProps) {
  const { areBonusesEnabled, equippedBonuses } = useEquippedBonuses(props.level.number);
  const [, setFrameTick] = useState(0);
  const { animations, addAnimation } = useAnimationEngine(() => setFrameTick((t) => t + 1));
  const pre = usePreSessionOnboarding(props.level, props.isEntranceAnimating, addAnimation);
  const effectsHandler = useBoardEffects(addAnimation, pre.tactical.handleTacticalMove);
  const session = useGameSession(
    pre.guided.effectiveConfig,
    buildSessionOpts(props, equippedBonuses, effectsHandler, pre),
  );
  const bonuses = useActiveGameBoardBonuses(session);
  const post = usePostSessionOnboarding({
    level: props.level,
    attemptCount: props.attemptCount,
    adaptiveTuning: props.adaptiveTuning,
    isEntranceAnimating: props.isEntranceAnimating,
    session,
    addAnimation,
    pre,
    bonusHintPoint: bonuses.bonusHintPoint,
  });
  const forwardGameOver = useCallback(
    (s: GameState) => props.onGameOver(s, pre.metrics.getAttemptMetrics()),
    [props, pre.metrics],
  );
  useGameOverEffect(session.state, forwardGameOver, pre.guided.isFinalStage, pre.guided.stageKey);
  useDebugGameOver(session.state, forwardGameOver);
  return {
    session,
    coach: post.effectiveCoach,
    opponentIntro: pre.opponentIntro,
    isGuidedTransitioning: pre.guided.isTransitioning,
    animations,
    handlePlay: useBoardPlayHandler(session, bonuses, pre, post),
    bonuses,
    areBonusesEnabled,
  };
}
