import { getHint, type GameState } from '@fourandsquare/game-core';
import type { MascotExpression } from '../components/MascotAvatar.js';
import { getFreeAllowedCells } from '../hooks/useGuidedStagesHelpers.js';
import type { TutorialStep } from '../model/types.js';

export interface GuidedCoachCue {
  readonly bubbleKey: string | null;
  readonly expression: MascotExpression;
}

function countPlayer1Dots(state: GameState): number {
  let count = 0;
  for (const row of state.grid.cells) {
    for (const cell of row) {
      if (cell === 'player1') count += 1;
    }
  }
  return count;
}

function resolveStage3FreeBuildCue(state: GameState, fallbackKey: string): GuidedCoachCue {
  if (getHint(state, 'player1', 'complete')) {
    return { bubbleKey: 'adventure.tutorial.oneCornerLeft', expression: 'surprised' };
  }
  if (countPlayer1Dots(state) >= 1) {
    return { bubbleKey: 'adventure.tutorial.keepBuilding', expression: 'encouraging' };
  }
  return { bubbleKey: fallbackKey, expression: 'encouraging' };
}

function resolveAllowedCellsCue(
  currentStep: TutorialStep,
  gameState: GameState,
  fallbackKey: string,
): GuidedCoachCue {
  if (getFreeAllowedCells(currentStep, gameState).length === 1) {
    return { bubbleKey: 'adventure.tutorial.oneCornerLeft', expression: 'encouraging' };
  }
  return { bubbleKey: fallbackKey, expression: 'encouraging' };
}

function resolveActiveStepCue(
  currentStep: TutorialStep,
  gameState: GameState,
  resolvedKey: string,
): GuidedCoachCue {
  if ((currentStep.allowedCells?.length ?? 0) >= 2) {
    return resolveAllowedCellsCue(currentStep, gameState, resolvedKey);
  }
  if (!currentStep.allowedCells && currentStep.id === 'lvl1-build') {
    return resolveStage3FreeBuildCue(gameState, resolvedKey);
  }
  return { bubbleKey: resolvedKey, expression: 'encouraging' };
}

export function resolveGuidedDynamicCoach(params: {
  readonly isGuided: boolean;
  readonly currentStep: TutorialStep | null;
  readonly gameState: GameState;
  readonly consecutiveRefused: number;
  readonly baseBubbleKey: string | null;
}): GuidedCoachCue {
  const { isGuided, currentStep, gameState, consecutiveRefused, baseBubbleKey } = params;
  if (!isGuided || !currentStep) return { bubbleKey: baseBubbleKey, expression: 'neutral' };
  if (consecutiveRefused === 1) {
    return { bubbleKey: 'adventure.tutorial.tapRingHint', expression: 'oops' };
  }
  if (consecutiveRefused >= 2) {
    return { bubbleKey: currentStep.bubbleKey, expression: 'oops' };
  }
  return resolveActiveStepCue(currentStep, gameState, baseBubbleKey ?? currentStep.bubbleKey);
}
