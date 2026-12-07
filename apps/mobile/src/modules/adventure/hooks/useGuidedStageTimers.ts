import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { analyticsService } from '../../../services/analyticsService.js';
import type { TutorialStep } from '../model/types.js';
import { markStepCompleted } from '../storage/tutorialStorage.js';

export type TimerRef = MutableRefObject<ReturnType<typeof setTimeout> | null>;

export function clearTimer(ref: TimerRef): void {
  if (ref.current) {
    clearTimeout(ref.current);
    ref.current = null;
  }
}

export function scheduleTimer(ref: TimerRef, fn: () => void, ms: number): void {
  clearTimer(ref);
  ref.current = setTimeout(() => {
    ref.current = null;
    fn();
  }, ms);
}

export function useStageTimers() {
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

export function trackStepDone(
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

export function useStageSetters() {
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
