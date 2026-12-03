import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { getCell, getHint, isCellFree, type GameState, type Point } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import {
  GUIDED_REFUSED_SHAKE_MS,
  isReducedMotionPreferred,
  type BoardAnimation,
} from '../../board/index.js';
import { COACH_CHECKMARK_DURATION_MS, GUIDED_STAGE_TRANSITION_MS } from '../config/index.js';
import type { AdventureLevel, TutorialStep } from '../model/types.js';
import { markStepCompleted } from '../storage/tutorialStorage.js';

export function getFreeAllowedCells(
  step: TutorialStep | undefined,
  state: GameState,
): readonly Point[] {
  if (!step?.allowedCells) return [];
  return step.allowedCells.filter(
    (pt) => isCellFree(state.grid, pt) && getCell(state.grid, pt) === 'empty',
  );
}

export function isLevelGuided(level: AdventureLevel): boolean {
  return level.tutorial.some((s) => s.preList !== undefined || s.allowedCells !== undefined);
}

export function useGuidedIdleTimer(
  active: boolean,
  setIdleMs: Dispatch<SetStateAction<number>>,
): void {
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setIdleMs((ms) => ms + 200), 200);
    return () => clearInterval(timer);
  }, [active, setIdleMs]);
}

export function useGuidedTapValidator(params: {
  readonly isGuided: boolean;
  readonly currentStep: TutorialStep | null;
  readonly onRefusedTap?: () => void;
  readonly onTriggerAnimation?: (anim: BoardAnimation) => void;
  readonly setIdleMs: Dispatch<SetStateAction<number>>;
}) {
  const { isGuided, currentStep, onRefusedTap, onTriggerAnimation, setIdleMs } = params;
  const [showPulsing, setShowPulsing] = useState(false);
  const [consecutiveRefused, setConsecutiveRefused] = useState(0);
  const stepRefusedRef = useRef(0);

  const resetForNextStep = useCallback(() => {
    stepRefusedRef.current = 0;
    setConsecutiveRefused(0);
    setShowPulsing(false);
  }, []);

  const validateTap = useCallback(
    (point: Point): boolean => {
      if (!isGuided || !currentStep?.allowedCells) return true;
      if (currentStep.allowedCells.some((c) => c.row === point.row && c.col === point.col)) {
        setConsecutiveRefused(0);
        setShowPulsing(false);
        setIdleMs(0);
        return true;
      }
      stepRefusedRef.current += 1;
      onRefusedTap?.();
      setConsecutiveRefused((c) => c + 1);
      setShowPulsing(true);
      onTriggerAnimation?.({
        type: 'point_shake',
        point,
        startMs: Date.now(),
        durationMs: GUIDED_REFUSED_SHAKE_MS,
      });
      return false;
    },
    [isGuided, currentStep, onRefusedTap, onTriggerAnimation, setIdleMs],
  );

  return { showPulsing, consecutiveRefused, stepRefusedRef, resetForNextStep, validateTap };
}

export function useGuidedStageAdvance(params: {
  readonly isGuided: boolean;
  readonly levelId: string;
  readonly currentStep: TutorialStep | null;
  readonly isFinalStage: boolean;
  readonly tap: ReturnType<typeof useGuidedTapValidator>;
  readonly setStageIndex: Dispatch<SetStateAction<number>>;
  readonly setIdleMs: Dispatch<SetStateAction<number>>;
}) {
  const { isGuided, levelId, currentStep, isFinalStage, tap, setStageIndex, setIdleMs } = params;
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [completedRecently, setCompletedRecently] = useState(false);
  const stageStartRef = useRef(Date.now());
  const checkmarkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleStageSquareFormed = useCallback((): boolean => {
    if (!isGuided || !currentStep) return false;
    analyticsService.track({
      eventName: 'tutorial_step_completed',
      properties: {
        levelId,
        step: currentStep.id,
        durationMs: Math.max(0, Date.now() - stageStartRef.current),
        refusedTaps: tap.stepRefusedRef.current,
      },
    });
    void markStepCompleted(currentStep.id);
    if (checkmarkTimerRef.current) clearTimeout(checkmarkTimerRef.current);
    setCompletedRecently(true);
    checkmarkTimerRef.current = setTimeout(
      () => setCompletedRecently(false),
      COACH_CHECKMARK_DURATION_MS,
    );
    if (isFinalStage) return false;
    setIsTransitioning(true);
    setTimeout(
      () => {
        stageStartRef.current = Date.now();
        tap.resetForNextStep();
        setStageIndex((i) => i + 1);
        setIdleMs(0);
        setIsTransitioning(false);
      },
      isReducedMotionPreferred() ? 0 : GUIDED_STAGE_TRANSITION_MS,
    );
    return true;
  }, [isGuided, currentStep, levelId, isFinalStage, tap, setStageIndex, setIdleMs]);

  return { isTransitioning, completedRecently, handleStageSquareFormed };
}

export function useGuidedStepDerived(params: {
  readonly level: AdventureLevel;
  readonly currentStep: TutorialStep | null;
  readonly showPulsing: boolean;
  readonly consecutiveRefused: number;
  readonly idleMs: number;
  readonly threshold: number;
}) {
  const { level, currentStep, showPulsing, consecutiveRefused, idleMs, threshold } = params;
  const effectiveConfig = useMemo(
    () =>
      currentStep
        ? { ...level.config, preList: currentStep.preList ?? level.config.preList }
        : level.config,
    [currentStep, level.config],
  );
  const getPulsingCells = useCallback(
    (state: GameState): readonly Point[] => {
      if (!currentStep?.allowedCells) return [];
      return showPulsing || idleMs >= currentStep.idleMs
        ? getFreeAllowedCells(currentStep, state)
        : [];
    },
    [currentStep, showPulsing, idleMs],
  );
  const getIdleHintPoint = useCallback(
    (state: GameState): Point | null => {
      if (!currentStep || currentStep.allowedCells || idleMs < currentStep.idleMs) return null;
      return getHint(state, 'player1', currentStep.intent)?.point ?? null;
    },
    [currentStep, idleMs],
  );
  const bubbleLimit = currentStep?.bubbleMs ?? Number.MAX_SAFE_INTEGER;
  const forceBubble =
    Boolean(currentStep) && (consecutiveRefused >= threshold || idleMs >= bubbleLimit);
  return { effectiveConfig, getPulsingCells, getIdleHintPoint, forceBubble };
}
