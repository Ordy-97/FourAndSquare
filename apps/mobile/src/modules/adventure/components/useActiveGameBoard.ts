import { useCallback, useState } from 'react';
import type { GameState, Point, TacticalMoveType } from '@fourandsquare/game-core';
import { applyMove } from '@fourandsquare/game-core';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import { useInGameReactions } from '../hooks/useInGameReactions.js';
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

interface BoardPlayDeps {
  readonly session: ReturnType<typeof useGameSession>;
  readonly bonuses: ReturnType<typeof useActiveGameBoardBonuses>;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly post: ReturnType<typeof usePostSessionOnboarding>;
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
  readonly onMoveReaction: ReturnType<typeof useInGameReactions>['onHumanMoveReaction'];
}

function executeValidatedPlay(point: Point, deps: BoardPlayDeps): void {
  const { session, pre, post, guides, onMoveReaction } = deps;
  const stateBefore = session.state;
  const res = applyMove(stateBefore, point);
  post.coach.handleMovePlayed({
    move: point,
    stateBefore,
    newSquares: res.newSquares,
    isHuman: true,
  });
  evaluateAndTrackMove({ pre, post, stateBefore, newSquaresCount: res.newSquares.length, point });
  onMoveReaction(stateBefore, res.state, point, res.newSquares);
  guides.mascot.evaluateHumanMove(stateBefore, point, res.newSquares);
  session.play(point);
}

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

function useActiveBoardLifecycle(
  input: BoardPlayDeps & { readonly props: UseActiveGameBoardProps },
) {
  const { props, session, pre } = input;
  const forwardGameOver = useCallback(
    (s: GameState) => props.onGameOver(s, pre.metrics.getAttemptMetrics()),
    [props, pre.metrics],
  );
  useGameOverEffect(session.state, forwardGameOver, pre.guided.isFinalStage, pre.guided.stageKey);
  useDebugGameOver(session.state, forwardGameOver);
  return useBoardPlayHandler(input);
}

function useActiveBoardPipeline(
  props: UseActiveGameBoardProps,
  addAnimation: (a: ReturnType<typeof useAnimationEngine>['animations'][number]) => void,
  onTacticalReaction: (t: TacticalMoveType) => void,
) {
  const { areBonusesEnabled, equippedBonuses } = useEquippedBonuses(props.level.number);
  const pre = usePreSessionOnboarding(props.level, props.isEntranceAnimating, addAnimation);
  const handleTactical = useCallback(
    (type: TacticalMoveType) => {
      pre.tactical.handleTacticalMove(type);
      onTacticalReaction(type);
    },
    [onTacticalReaction, pre.tactical],
  );
  const effectsHandler = useBoardEffects(addAnimation, handleTactical);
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
  const reactions = useInGameReactions(props.level.id);
  const pipeline = useActiveBoardPipeline(props, addAnimation, reactions.onTacticalReaction);
  const { areBonusesEnabled, pre, session, bonuses, post } = pipeline;
  const isTutorialActive = pre.guided.isGuided || post.coach.isTutorialActive;
  const guides = useBoardInteractiveGuides({
    level: props.level,
    session,
    isOpponentIntroPending: pre.opponentIntro.isPending,
    isCoachWelcomePending: pre.coachWelcome.isPending,
    isTutorialActive,
  });
  const handlePlay = useActiveBoardLifecycle({
    props,
    session,
    pre,
    bonuses,
    post,
    guides,
    onMoveReaction: reactions.onHumanMoveReaction,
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
    activeReaction: reactions.activeReaction,
  };
}
