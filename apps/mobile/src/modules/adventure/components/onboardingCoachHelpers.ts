import type { Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import type { useAimlessCoach } from '../hooks/useAimlessCoach.js';
import type { useCoach } from '../hooks/useCoach.js';
import type { useLevel2TurnCoach } from '../hooks/useLevel2TurnCoach.js';
import { resolveGuidedDynamicCoach } from '../services/guidedDynamicCoach.js';
import type { usePreSessionOnboarding } from './useActiveBoardOnboarding.js';

function resolveBubbleKey(keys: readonly (string | null | undefined)[]): string | null {
  return keys.find((k): k is string => Boolean(k)) ?? null;
}

interface EffectiveCoachParams {
  readonly coach: ReturnType<typeof useCoach>;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly session: ReturnType<typeof useGameSession>;
  readonly aimless: ReturnType<typeof useAimlessCoach>;
  readonly level2Turn: ReturnType<typeof useLevel2TurnCoach>;
  readonly silentHintPoint: Point | null;
  readonly bonusHintPoint: Point | null;
}

function resolveCoachHintPoint(p: EffectiveCoachParams): Point | null {
  if (p.pre.guided.currentStep?.allowedCells) return null;
  return (
    p.aimless.aimlessHintPoint ??
    p.pre.guided.getIdleHintPoint(p.session.state) ??
    p.coach.hintPoint ??
    p.silentHintPoint ??
    p.bonusHintPoint
  );
}

export function buildEffectiveCoach(params: EffectiveCoachParams) {
  const { coach, pre, session, aimless, level2Turn } = params;
  const hintPoint = resolveCoachHintPoint(params);
  const pulsingCells = pre.guided.isGuided ? pre.guided.getPulsingCells(session.state) : [];
  const dynamicGuided = resolveGuidedDynamicCoach({
    isGuided: pre.guided.isGuided,
    currentStep: pre.guided.currentStep,
    gameState: session.state,
    consecutiveRefused: pre.guided.consecutiveRefused,
    baseBubbleKey: pre.guided.guidedBubbleKey,
  });
  const bubbleKey = resolveBubbleKey([
    dynamicGuided.bubbleKey,
    level2Turn.turnBubbleKey,
    pre.tactical.tacticalBubbleKey,
    aimless.aimlessBubbleKey,
    coach.bubbleKey,
  ]);
  return {
    ...coach,
    hintPoint,
    pulsingCells,
    bubbleKey,
    completedRecently: pre.guided.isGuided ? pre.guided.completedRecently : coach.completedRecently,
    completedMessageKey: pre.guided.isGuided ? pre.guided.completedMessageKey : null,
    expression: pre.guided.isGuided ? dynamicGuided.expression : ('neutral' as const),
  };
}
