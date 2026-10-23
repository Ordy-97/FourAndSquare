import type { Dispatch } from 'react';
import type { BoardAnimation } from '../../board/index.js';
import { getBoardAudio } from '../../board/index.js';
import { COACH_CHECKMARK_DURATION_MS, COACH_SHAKE_DURATION_MS } from '../config/index.js';
import type { CoachMachineEvent } from '../services/coachMachine.js';
import type { StepEvaluation } from '../services/stepProgressEvaluator.js';
import { markStepCompleted } from '../storage/tutorialStorage.js';
import type { CoachMoveParams } from './useCoach.js';

export function handlePostMoveEffects(
  params: CoachMoveParams,
  evalRes: StepEvaluation,
  stepId: string,
  options: {
    readonly dispatch: Dispatch<CoachMachineEvent>;
    readonly onTriggerAnimation?: (anim: BoardAnimation) => void;
  },
): void {
  const { dispatch, onTriggerAnimation } = options;
  if (params.isHuman && evalRes.completesStep) {
    void markStepCompleted(stepId);
    getBoardAudio().play('combo', { volume: 0.8, controller: 'human' });
    setTimeout(() => dispatch({ type: 'COMPLETE_FLASH_EXPIRED' }), COACH_CHECKMARK_DURATION_MS);
  } else if (params.isHuman && !evalRes.advances) {
    onTriggerAnimation?.({
      type: 'point_shake',
      point: params.move,
      startMs: Date.now(),
      durationMs: COACH_SHAKE_DURATION_MS,
    });
  }
}
