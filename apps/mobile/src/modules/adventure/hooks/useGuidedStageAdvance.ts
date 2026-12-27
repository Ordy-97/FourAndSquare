import {
  useCallback,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import confetti from 'canvas-confetti';
import { trackMetaTutorialCompleted } from '../../ads/index.js';
import { isReducedMotionPreferred } from '../../board/index.js';
import {
  COACH_CHECKMARK_DURATION_MS,
  GUIDED_STAGE_CELEBRATE_MS,
  GUIDED_STAGE_FADE_MS,
  GUIDED_STAGE_PROMPT_MS,
} from '../config/index.js';
import type { TutorialStep } from '../model/types.js';
import type { useGuidedTapValidator } from './useGuidedStagesHelpers.js';
import {
  clearTimer,
  scheduleTimer,
  trackStepDone,
  useStageSetters,
  useStageTimers,
} from './useGuidedStageTimers.js';

export interface GuidedStageAdvanceParams {
  readonly isGuided: boolean;
  readonly levelId: string;
  readonly stageIndex: number;
  readonly currentStep: TutorialStep | null;
  readonly isFinalStage: boolean;
  readonly tap: ReturnType<typeof useGuidedTapValidator>;
  readonly setStageIndex: Dispatch<SetStateAction<number>>;
  readonly setIdleMs: Dispatch<SetStateAction<number>>;
}

type StageSetters = ReturnType<typeof useStageSetters>['setters'];
type StageTimers = ReturnType<typeof useStageTimers>;

function useAdvanceCallback(
  p: GuidedStageAdvanceParams,
  setters: StageSetters,
  timers: StageTimers,
  stageStartRef: MutableRefObject<number>,
) {
  return useCallback(() => {
    stageStartRef.current = Date.now();
    p.tap.resetForNextStep();
    p.setStageIndex((i) => i + 1);
    p.setIdleMs(0);
    setters.setCompletedRecently(false);
    setters.setCompletedMessageKey(null);
    setters.setIsStageFading(false);
    setters.setIsTransitioning(false);
    setters.setStagePromptVisible(true);
    scheduleTimer(
      timers.promptRef,
      () => setters.setStagePromptVisible(false),
      GUIDED_STAGE_PROMPT_MS,
    );
  }, [p, setters, timers, stageStartRef]);
}

function handleFinalOrTransition(
  isFinalStage: boolean,
  timers: StageTimers,
  setters: StageSetters,
  advanceToNextStage: () => void,
): boolean {
  if (isFinalStage) {
    scheduleTimer(
      timers.checkmarkRef,
      () => {
        setters.setCompletedRecently(false);
        setters.setCompletedMessageKey(null);
      },
      COACH_CHECKMARK_DURATION_MS,
    );
    return false;
  }
  if (isReducedMotionPreferred()) {
    advanceToNextStage();
    return true;
  }
  setters.setIsTransitioning(true);
  scheduleTimer(timers.fadeRef, () => setters.setIsStageFading(true), GUIDED_STAGE_CELEBRATE_MS);
  scheduleTimer(
    timers.advanceRef,
    advanceToNextStage,
    GUIDED_STAGE_CELEBRATE_MS + GUIDED_STAGE_FADE_MS,
  );
  return true;
}

function resolveDoneKeyAndCelebrate(isFinalStage: boolean, levelId: string, stageIndex: number) {
  if (isFinalStage && levelId === 'level-1') {
    void trackMetaTutorialCompleted();
    if (!isReducedMotionPreferred()) {
      try {
        void confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      } catch {
        // Ignore headless canvas environments without 2d context
      }
    }
    return 'adventure.tutorial.firstSquareDone';
  }
  return stageIndex === 1
    ? 'adventure.tutorial.level1Step2Done'
    : 'adventure.tutorial.level1Step1Done';
}

export function useGuidedStageAdvance(params: GuidedStageAdvanceParams) {
  const { isGuided, levelId, stageIndex, currentStep, isFinalStage, tap } = params;
  const st = useStageSetters();
  const stageStartRef = useRef(Date.now());
  const timers = useStageTimers();
  const advanceToNextStage = useAdvanceCallback(params, st.setters, timers, stageStartRef);

  const handleStageSquareFormed = useCallback((): boolean => {
    if (!isGuided || !currentStep) return false;
    trackStepDone(levelId, currentStep, stageStartRef.current, tap.stepRefusedRef.current);
    clearTimer(timers.promptRef);
    st.setters.setStagePromptVisible(false);
    st.setters.setCompletedRecently(true);
    st.setters.setCompletedMessageKey(
      resolveDoneKeyAndCelebrate(isFinalStage, levelId, stageIndex),
    );
    return handleFinalOrTransition(isFinalStage, timers, st.setters, advanceToNextStage);
  }, [
    isGuided,
    currentStep,
    levelId,
    stageIndex,
    isFinalStage,
    tap,
    advanceToNextStage,
    timers,
    st.setters,
  ]);

  return {
    isTransitioning: st.isTransitioning,
    isStageFading: st.isStageFading,
    completedRecently: st.completedRecently,
    completedMessageKey: st.completedMessageKey,
    stagePromptVisible: st.stagePromptVisible,
    handleStageSquareFormed,
  };
}
