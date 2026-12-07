import { useCallback, useState } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { applyMove } from '@fourandsquare/game-core';
import { useAnimationEngine, useGameSession } from '../../board/index.js';
import { useNewRulePrompt } from '../hooks/useNewRulePrompt.js';
import { useVictoryGridReaction } from '../hooks/useVictoryGridReaction.js';
import type { useInGameReactions } from '../hooks/useInGameReactions.js';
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
  isSessionGameplayPaused,
  useAdventureBoardReactions,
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
  if (!(res.state.endResult.isGameOver && res.state.endResult.isVictory)) {
    onMoveReaction(stateBefore, res.state, point, res.newSquares);
  }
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
