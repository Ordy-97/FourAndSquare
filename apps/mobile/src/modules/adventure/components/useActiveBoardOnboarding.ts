import { useEffect, useMemo, useRef } from 'react';
import type { AdaptiveTuning, GameState, Point } from '@fourandsquare/game-core';
import type { BoardAnimation, useGameSession } from '../../board/index.js';
import { useAdaptiveSilentHint } from '../hooks/useAdaptiveSilentHint.js';
import { useAimlessCoach } from '../hooks/useAimlessCoach.js';
import { useCoach } from '../hooks/useCoach.js';
import { useCoachWelcome } from '../hooks/useCoachWelcome.js';
import { useGuidedStages } from '../hooks/useGuidedStages.js';
import { useLevel2TurnCoach } from '../hooks/useLevel2TurnCoach.js';
import { useOnboardingMetrics } from '../hooks/useOnboardingMetrics.js';
import { useOpponentIntro } from '../hooks/useOpponentIntro.js';
import { useTacticalCoach } from '../hooks/useTacticalCoach.js';
import type { AdventureLevel } from '../model/types.js';
import { buildEffectiveCoach } from './onboardingCoachHelpers.js';

export function usePreSessionOnboarding(
  level: AdventureLevel,
  isEntranceAnimating: boolean | undefined,
  addAnimation: (anim: BoardAnimation) => void,
) {
  const metrics = useOnboardingMetrics(level.id, level.number);
  const opponentIntro = useOpponentIntro(level);
  const coachWelcome = useCoachWelcome(level.number);
  const tactical = useTacticalCoach(level.number);
  const guided = useGuidedStages({
    level,
    enabled: !isEntranceAnimating && !opponentIntro.isPending && !coachWelcome.isPending,
    onTriggerAnimation: addAnimation,
    onRefusedTap: metrics.recordRefusedTap,
  });

  const wasVisibleRef = useRef(false);
  useEffect(() => {
    if (wasVisibleRef.current && !opponentIntro.isVisible) metrics.resetStartClock();
    wasVisibleRef.current = opponentIntro.isVisible;
  }, [opponentIntro.isVisible, metrics]);

  return { metrics, opponentIntro, coachWelcome, tactical, guided };
}

export interface PostSessionOnboardingParams {
  readonly level: AdventureLevel;
  readonly attemptCount: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly isEntranceAnimating?: boolean;
  readonly session: ReturnType<typeof useGameSession>;
  readonly addAnimation: (anim: BoardAnimation) => void;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly bonusHintPoint: Point | null;
}

export function usePostSessionOnboarding(params: PostSessionOnboardingParams) {
  const { level, attemptCount, adaptiveTuning, isEntranceAnimating, session, addAnimation, pre } =
    params;
  const enabled =
    !isEntranceAnimating && !pre.opponentIntro.isPending && !pre.coachWelcome.isPending;
  const coach = useCoach({
    level,
    gameState: session.state,
    onTriggerAnimation: addAnimation,
    isGameOver: session.state.endResult.isGameOver,
    initialShowRing: attemptCount > 1 && level.number === 4,
    enabled: enabled && !pre.guided.isGuided,
  });
  const silentHint = useAdaptiveSilentHint({
    gameState: session.state,
    hintAfterMs: adaptiveTuning?.hintAfterMs ?? null,
    isEntranceAnimating: !enabled,
  });
  const aimless = useAimlessCoach(level, session.state, session.aiThinking);
  const level2Turn = useLevel2TurnCoach(
    level,
    session.state.activePlayer,
    session.state.endResult.isGameOver,
  );
  const effectiveCoach = useMemo(
    () =>
      buildEffectiveCoach({
        coach,
        pre,
        session,
        aimless,
        level2Turn,
        silentHintPoint: silentHint.silentHintPoint,
        bonusHintPoint: params.bonusHintPoint,
      }),
    [coach, pre, session, aimless, level2Turn, silentHint.silentHintPoint, params.bonusHintPoint],
  );
  return { coach, silentHint, aimless, level2Turn, effectiveCoach };
}

export function clearInteractiveCoach(
  post: ReturnType<typeof usePostSessionOnboarding>,
  tacticalClear: () => void,
): void {
  post.coach.onUserInteraction();
  post.silentHint.onUserInteraction();
  post.level2Turn.clearTurnBubble();
  tacticalClear();
}

export function evaluateAndTrackMove(params: {
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly post: ReturnType<typeof usePostSessionOnboarding>;
  readonly stateBefore: GameState;
  readonly newSquaresCount: number;
  readonly point: Point;
}): void {
  const { pre, post, stateBefore, newSquaresCount, point } = params;
  const isProgress = post.aimless.evaluateHumanMove(stateBefore, point);
  pre.metrics.recordMoveMetrics(isProgress, newSquaresCount, stateBefore.movesCount);
  if (pre.guided.isGuided && newSquaresCount > 0) pre.guided.handleStageSquareFormed();
}
