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
import { GUIDED_REFUSED_SHAKE_MS, type BoardAnimation } from '../../board/index.js';
import type { AdventureLevel, TutorialStep } from '../model/types.js';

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

function emitRefusedShake(
  onTriggerAnimation: ((anim: BoardAnimation) => void) | undefined,
  point: Point,
): void {
  onTriggerAnimation?.({
    type: 'point_shake',
    point,
    startMs: Date.now(),
    durationMs: GUIDED_REFUSED_SHAKE_MS,
  });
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
      emitRefusedShake(onTriggerAnimation, point);
      return false;
    },
    [isGuided, currentStep, onRefusedTap, onTriggerAnimation, setIdleMs],
  );

  return { showPulsing, consecutiveRefused, stepRefusedRef, resetForNextStep, validateTap };
}

function useGuidedHintCallbacks(
  currentStep: TutorialStep | null,
  showPulsing: boolean,
  idleMs: number,
) {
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
  return { getPulsingCells, getIdleHintPoint };
}

export function useGuidedStepDerived(params: {
  readonly level: AdventureLevel;
  readonly currentStep: TutorialStep | null;
  readonly showPulsing: boolean;
  readonly consecutiveRefused: number;
  readonly idleMs: number;
  readonly threshold: number;
  readonly stagePromptVisible: boolean;
}) {
  const {
    level,
    currentStep,
    showPulsing,
    consecutiveRefused,
    idleMs,
    threshold,
    stagePromptVisible,
  } = params;
  const effectiveConfig = useMemo(
    () =>
      currentStep
        ? { ...level.config, preList: currentStep.preList ?? level.config.preList }
        : level.config,
    [currentStep, level.config],
  );
  const { getPulsingCells, getIdleHintPoint } = useGuidedHintCallbacks(
    currentStep,
    showPulsing,
    idleMs,
  );
  const bubbleLimit = currentStep?.bubbleMs ?? Number.MAX_SAFE_INTEGER;
  const forceBubble =
    Boolean(currentStep) &&
    (stagePromptVisible || consecutiveRefused >= threshold || idleMs >= bubbleLimit);
  return { effectiveConfig, getPulsingCells, getIdleHintPoint, forceBubble };
}
