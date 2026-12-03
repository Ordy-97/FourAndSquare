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
    isGuidedStageFading: pre.guided.isStageFading,
    guidedProgress: buildGuidedProgress(pre.guided),
    animations,
    handlePlay: useBoardPlayHandler(session, bonuses, pre, post),
    bonuses,
    areBonusesEnabled,
  };
}
