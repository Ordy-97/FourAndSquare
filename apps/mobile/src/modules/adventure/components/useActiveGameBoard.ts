import { useCallback, useState } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import { useNewRulePrompt } from '../hooks/useNewRulePrompt.js';
import { useVictoryGridReaction } from '../hooks/useVictoryGridReaction.js';
import {
  clearInteractiveCoach,
  usePostSessionOnboarding,
  usePreSessionOnboarding,
} from './useActiveBoardOnboarding.js';
import { useActiveGameBoardBonuses } from './useActiveGameBoardBonuses.js';
import { useDebugGameOver, useGameOverEffect } from './useActiveGameBoardGameOver.js';
import {
  buildSessionOpts,
  executeValidatedPlay,
  isSessionGameplayPaused,
  useAdventureBoardReactions,
  useBoardEffects,
  useEquippedBonuses,
  type BoardPlayDeps,
  type UseActiveGameBoardProps,
} from './useActiveGameBoardHelpers.js';
import { buildGuidedProgress } from './useActiveGameBoardTypes.js';
import { useBoardInteractiveGuides } from './useBoardInteractiveGuides.js';

function useBoardPlayHandler(deps: BoardPlayDeps) {
  const { bonuses, pre, post, guides } = deps;
  return useCallback(
    (point: Point) => {
      if (bonuses.isLockSelecting) {
        bonuses.applyLockAt(point);
        return;
      }
      bonuses.commitPendingUndo();
      bonuses.clearHint();
      clearInteractiveCoach(post, pre.tactical.clearTacticalBubble);
      guides.mascot.clearBubble();
      if (!pre.guided.validateTap(point)) return;
      executeValidatedPlay(point, deps);
    },
    [bonuses, deps, guides, pre, post],
  );
}

function useBoardEndHandler(
  props: UseActiveGameBoardProps,
  session: ReturnType<typeof useGameSession>,
  pre: ReturnType<typeof usePreSessionOnboarding>,
  openedNewObjective: boolean,
) {
  return useCallback(
    (s: GameState) => {
      const ctx = {
        history: session.history,
        bonusUsed: session.bonusState.bonusUsed,
        openedNewObjective,
      };
      props.onGameOver(s, pre.metrics.getAttemptMetrics(), ctx);
    },
    [props, pre.metrics, session.history, session.bonusState.bonusUsed, openedNewObjective],
  );
}

function useActiveBoardLifecycle(
  input: BoardPlayDeps & {
    readonly props: UseActiveGameBoardProps;
    readonly openedNewObjective: boolean;
  },
) {
  const { props, session, pre, openedNewObjective } = input;
  const forwardGameOver = useBoardEndHandler(props, session, pre, openedNewObjective);
  useGameOverEffect(session.state, forwardGameOver, pre.guided.isFinalStage, pre.guided.stageKey);
  useDebugGameOver(session.state, forwardGameOver);
  return useBoardPlayHandler(input);
}

function useActiveBoardPipeline(
  props: UseActiveGameBoardProps,
  addAnimation: (a: ReturnType<typeof useAnimationEngine>['animations'][number]) => void,
) {
  const { areBonusesEnabled, equippedBonuses } = useEquippedBonuses(props.level.number);
  const pre = usePreSessionOnboarding(props.level, props.isEntranceAnimating, addAnimation);
  const newRule = useNewRulePrompt(props.level);
  const isPaused = isSessionGameplayPaused(props, pre, newRule);
  const { handleTactical, onHumanMoveReaction } = useAdventureBoardReactions(
    props.level,
    addAnimation,
    pre.tactical.handleTacticalMove,
  );
  const effectsHandler = useBoardEffects(addAnimation, handleTactical);
  const session = useGameSession(
    pre.guided.effectiveConfig,
    buildSessionOpts(props, { equippedBonuses, effectsHandler, pre, isPaused }),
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
  return { areBonusesEnabled, pre, newRule, session, bonuses, post, onHumanMoveReaction };
}

export function useActiveGameBoard(props: UseActiveGameBoardProps) {
  const [, setFrameTick] = useState(0);
  const { animations, addAnimation } = useAnimationEngine(() => setFrameTick((t) => t + 1));
  const { areBonusesEnabled, pre, newRule, session, bonuses, post, onHumanMoveReaction } =
    useActiveBoardPipeline(props, addAnimation);
  useVictoryGridReaction({ ...props, gameState: session.state, addAnimation });
  const guides = useBoardInteractiveGuides({
    level: props.level,
    session,
    newRule,
    isOpponentIntroPending: pre.opponentIntro.isPending,
    isCoachWelcomePending: pre.coachWelcome.isPending,
    isTutorialActive: pre.guided.isGuided || post.coach.isTutorialActive,
  });
  const handlePlay = useActiveBoardLifecycle({
    props,
    session,
    pre,
    bonuses,
    post,
    guides,
    onMoveReaction: onHumanMoveReaction,
    openedNewObjective: newRule.openedInAttempt,
  });
  return {
    session,
    coach: post.effectiveCoach,
    guides,
    opponentIntro: pre.opponentIntro,
    coachWelcome: pre.coachWelcome,
    isGuidedTransitioning: pre.guided.isTransitioning,
    isGuidedStageFading: pre.guided.isStageFading,
    guidedProgress: buildGuidedProgress(pre.guided),
    animations,
    handlePlay,
    bonuses,
    areBonusesEnabled,
  };
}
