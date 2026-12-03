import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import { isReducedMotionPreferred } from '../../board/index.js';
import { analyticsService } from '../../../services/analyticsService.js';
import {
  COACH_CHECKMARK_DURATION_MS,
  GUIDED_STAGE_CELEBRATE_MS,
  GUIDED_STAGE_FADE_MS,
  GUIDED_STAGE_PROMPT_MS,
} from '../config/index.js';
import type { TutorialStep } from '../model/types.js';
import { markStepCompleted } from '../storage/tutorialStorage.js';
import type { useGuidedTapValidator } from './useGuidedStagesHelpers.js';

type TimerRef = MutableRefObject<ReturnType<typeof setTimeout> | null>;

function clearTimer(ref: TimerRef): void {
  if (ref.current) {
    clearTimeout(ref.current);
    ref.current = null;
  }
}

function scheduleTimer(ref: TimerRef, fn: () => void, ms: number): void {
  clearTimer(ref);
  ref.current = setTimeout(() => {
    ref.current = null;
    fn();
  }, ms);
}

function useStageTimers() {
  const checkmarkRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const promptRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      clearTimer(checkmarkRef);
      clearTimer(fadeRef);
      clearTimer(advanceRef);
      clearTimer(promptRef);
    },
    [],
  );
  return useMemo(() => ({ checkmarkRef, fadeRef, advanceRef, promptRef }), []);
}

function trackStepDone(
  levelId: string,
  step: TutorialStep,
  startMs: number,
  refusedTaps: number,
): void {
  analyticsService.track({
    eventName: 'tutorial_step_completed',
    properties: {
      levelId,
      step: step.id,
      durationMs: Math.max(0, Date.now() - startMs),
      refusedTaps,
    },
  });
  void markStepCompleted(step.id);
}

function useStageSetters() {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isStageFading, setIsStageFading] = useState(false);
  const [completedRecently, setCompletedRecently] = useState(false);
  const [completedMessageKey, setCompletedMessageKey] = useState<string | null>(null);
  const [stagePromptVisible, setStagePromptVisible] = useState(false);
  const setters = useMemo(
    () => ({
      setIsTransitioning,
      setIsStageFading,
      setCompletedRecently,
      setCompletedMessageKey,
      setStagePromptVisible,
    }),
    [],
  );
  return {
    isTransitioning,
    isStageFading,
    completedRecently,
    completedMessageKey,
    stagePromptVisible,
    setters,
  };
}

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

function useAdvanceCallback(
  p: GuidedStageAdvanceParams,
  setters: ReturnType<typeof useStageSetters>['setters'],
  timers: ReturnType<typeof useStageTimers>,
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
      stageIndex === 1
        ? 'adventure.tutorial.level1Step2Done'
        : 'adventure.tutorial.level1Step1Done',
    );
    if (isFinalStage) {
      scheduleTimer(
        timers.checkmarkRef,
        () => {
          st.setters.setCompletedRecently(false);
          st.setters.setCompletedMessageKey(null);
        },
        COACH_CHECKMARK_DURATION_MS,
      );
      return false;
    }
    if (isReducedMotionPreferred()) {
      advanceToNextStage();
      return true;
    }
    st.setters.setIsTransitioning(true);
    scheduleTimer(
      timers.fadeRef,
      () => st.setters.setIsStageFading(true),
      GUIDED_STAGE_CELEBRATE_MS,
    );
    scheduleTimer(
      timers.advanceRef,
      advanceToNextStage,
      GUIDED_STAGE_CELEBRATE_MS + GUIDED_STAGE_FADE_MS,
    );
    return true;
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
