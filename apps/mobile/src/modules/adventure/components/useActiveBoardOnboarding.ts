import { useEffect, useMemo, useRef } from 'react';
import type { AdaptiveTuning, GameState, Point } from '@fourandsquare/game-core';
import type { BoardAnimation, useGameSession } from '../../board/index.js';
import { useAdaptiveSilentHint } from '../hooks/useAdaptiveSilentHint.js';
import { useAimlessCoach } from '../hooks/useAimlessCoach.js';
import { useCoach } from '../hooks/useCoach.js';
import { useGuidedStages } from '../hooks/useGuidedStages.js';
import { useLevel2TurnCoach } from '../hooks/useLevel2TurnCoach.js';
import { useOnboardingMetrics } from '../hooks/useOnboardingMetrics.js';
import { useOpponentIntro } from '../hooks/useOpponentIntro.js';
import { useTacticalCoach } from '../hooks/useTacticalCoach.js';
import type { AdventureLevel } from '../model/types.js';

export function usePreSessionOnboarding(
  level: AdventureLevel,
  isEntranceAnimating: boolean | undefined,
  addAnimation: (anim: BoardAnimation) => void,
) {
  const metrics = useOnboardingMetrics(level.id, level.number);
  const opponentIntro = useOpponentIntro(level);
  const tactical = useTacticalCoach(level.number);
  const guided = useGuidedStages({
    level,
    enabled: !isEntranceAnimating && !opponentIntro.isPending,
    onTriggerAnimation: addAnimation,
    onRefusedTap: metrics.recordRefusedTap,
  });

  const wasVisibleRef = useRef(false);
  useEffect(() => {
    if (wasVisibleRef.current && !opponentIntro.isVisible) metrics.resetStartClock();
    wasVisibleRef.current = opponentIntro.isVisible;
  }, [opponentIntro.isVisible, metrics]);

  return { metrics, opponentIntro, tactical, guided };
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

function resolveBubbleKey(keys: readonly (string | null | undefined)[]): string | null {
  return keys.find((k): k is string => Boolean(k)) ?? null;
}

function resolveEffectiveHint(
  hasAllowedCells: boolean,
  pts: {
    readonly aimlessHint: Point | null;
    readonly guidedIdleHint: Point | null;
    readonly coachHint: Point | null;
    readonly silentHint: Point | null;
    readonly bonusHint: Point | null;
  },
): Point | null {
  if (hasAllowedCells) return null;
  return pts.aimlessHint ?? pts.guidedIdleHint ?? pts.coachHint ?? pts.silentHint ?? pts.bonusHint;
}

function buildEffectiveCoach(params: {
  readonly coach: ReturnType<typeof useCoach>;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly session: ReturnType<typeof useGameSession>;
  readonly aimless: ReturnType<typeof useAimlessCoach>;
  readonly level2Turn: ReturnType<typeof useLevel2TurnCoach>;
  readonly silentHintPoint: Point | null;
  readonly bonusHintPoint: Point | null;
}) {
  const { coach, pre, session, aimless, level2Turn, silentHintPoint, bonusHintPoint } = params;
  const hasAllowedCells = Boolean(pre.guided.currentStep?.allowedCells);
  const hintPoint = resolveEffectiveHint(hasAllowedCells, {
    aimlessHint: aimless.aimlessHintPoint,
    guidedIdleHint: pre.guided.getIdleHintPoint(session.state),
    coachHint: coach.hintPoint,
    silentHint: silentHintPoint,
    bonusHint: bonusHintPoint,
  });
  const pulsingCells = pre.guided.isGuided ? pre.guided.getPulsingCells(session.state) : [];
  const bubbleKey = resolveBubbleKey([
    pre.guided.guidedBubbleKey,
    level2Turn.turnBubbleKey,
    pre.tactical.tacticalBubbleKey,
    aimless.aimlessBubbleKey,
    coach.bubbleKey,
  ]);
  const completedRecently = pre.guided.isGuided
    ? pre.guided.completedRecently
    : coach.completedRecently;
  const completedMessageKey = pre.guided.isGuided ? pre.guided.completedMessageKey : null;

  return { ...coach, hintPoint, pulsingCells, bubbleKey, completedRecently, completedMessageKey };
}

export function usePostSessionOnboarding(params: PostSessionOnboardingParams) {
  const { level, attemptCount, adaptiveTuning, isEntranceAnimating, session, addAnimation, pre } =
    params;
  const enabled = !isEntranceAnimating && !pre.opponentIntro.isPending;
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
