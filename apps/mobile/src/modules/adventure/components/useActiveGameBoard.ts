import { useCallback, useState } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { applyMove } from '@fourandsquare/game-core';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import {
  clearInteractiveCoach,
  evaluateAndTrackMove,
  usePostSessionOnboarding,
  usePreSessionOnboarding,
} from './useActiveBoardOnboarding.js';
import { useActiveGameBoardBonuses } from './useActiveGameBoardBonuses.js';
import { useDebugGameOver, useGameOverEffect } from './useActiveGameBoardGameOver.js';
import {
  buildGuidedProgress,
  buildSessionOpts,
  useBoardEffects,
  useEquippedBonuses,
  type UseActiveGameBoardProps,
} from './useActiveGameBoardHelpers.js';
import { useBoardInteractiveGuides } from './useBoardInteractiveGuides.js';

function useBoardPlayHandler(p: {
  readonly session: ReturnType<typeof useGameSession>;
  readonly bonuses: ReturnType<typeof useActiveGameBoardBonuses>;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly post: ReturnType<typeof usePostSessionOnboarding>;
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
}) {
  const { session, bonuses, pre, post, guides } = p;
  return useCallback(
    (point: Point) => {
      if (bonuses.isLockSelecting) {
        bonuses.setPendingLockPoint(point);
        return;
      }
      bonuses.clearHint();
      clearInteractiveCoach(post, pre.tactical.clearTacticalBubble);
      guides.mascot.clearBubble();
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
      guides.mascot.evaluateHumanMove(stateBefore, point, res.newSquares);
      session.play(point);
    },
    [bonuses, guides.mascot, pre, post, session],
  );
}

function useActiveBoardLifecycle(input: {
  readonly props: UseActiveGameBoardProps;
  readonly session: ReturnType<typeof useGameSession>;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly bonuses: ReturnType<typeof useActiveGameBoardBonuses>;
  readonly post: ReturnType<typeof usePostSessionOnboarding>;
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
}) {
  const { props, session, pre, bonuses, post, guides } = input;
  const forwardGameOver = useCallback(
    (s: GameState) => props.onGameOver(s, pre.metrics.getAttemptMetrics()),
    [props, pre.metrics],
  );
  useGameOverEffect(session.state, forwardGameOver, pre.guided.isFinalStage, pre.guided.stageKey);
  useDebugGameOver(session.state, forwardGameOver);
  return useBoardPlayHandler({ session, bonuses, pre, post, guides });
}

function useActiveBoardPipeline(
  props: UseActiveGameBoardProps,
  addAnimation: (a: ReturnType<typeof useAnimationEngine>['animations'][number]) => void,
) {
  const { areBonusesEnabled, equippedBonuses } = useEquippedBonuses(props.level.number);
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
  return { areBonusesEnabled, pre, session, bonuses, post };
}

export function useActiveGameBoard(props: UseActiveGameBoardProps) {
  const [, setFrameTick] = useState(0);
  const { animations, addAnimation } = useAnimationEngine(() => setFrameTick((t) => t + 1));
  const { areBonusesEnabled, pre, session, bonuses, post } = useActiveBoardPipeline(
    props,
    addAnimation,
  );
  const guides = useBoardInteractiveGuides({
    level: props.level,
    session,
    isOpponentIntroPending: pre.opponentIntro.isPending,
    isCoachWelcomePending: pre.coachWelcome.isPending,
    isTutorialActive: pre.guided.isGuided || post.coach.isTutorialActive,
  });
  const handlePlay = useActiveBoardLifecycle({ props, session, pre, bonuses, post, guides });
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
