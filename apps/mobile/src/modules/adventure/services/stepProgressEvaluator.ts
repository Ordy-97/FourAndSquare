import type { GameState, PlayerId, Point, Square } from '@fourandsquare/game-core';
import { getHint } from '@fourandsquare/game-core';
import type { TutorialStep } from '../model/types.js';

export interface StepEvaluation {
  readonly advances: boolean;
  readonly completesStep: boolean;
}

function matchesPoint(a: Point, b: Point): boolean {
  return a.row === b.row && a.col === b.col;
}

export function evaluateStepProgress(params: {
  readonly step: TutorialStep;
  readonly stateBefore: GameState;
  readonly move: Point;
  readonly newSquares: readonly Square[];
  readonly player: PlayerId;
  readonly isHuman: boolean;
}): StepEvaluation {
  const { step, stateBefore, move, newSquares, player, isHuman } = params;
  if (!isHuman) {
    return { advances: true, completesStep: false };
  }

  if (step.completeWhen === 'pointPlaced') {
    return { advances: true, completesStep: true };
  }

  if (step.completeWhen === 'squareFormed') {
    if (newSquares.length > 0) return { advances: true, completesStep: true };
    return { advances: true, completesStep: false };
  }

  if (step.completeWhen === 'blocked') {
    const hint = getHint(stateBefore, player, 'block');
    const blocked = hint ? matchesPoint(move, hint.point) : false;
    return { advances: blocked, completesStep: blocked };
  }

  if (step.completeWhen === 'chained') {
    const chained = newSquares.length > 0;
    return { advances: chained, completesStep: chained };
  }

  return { advances: true, completesStep: false };
}
