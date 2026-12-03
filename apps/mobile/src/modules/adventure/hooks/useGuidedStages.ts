import { useState } from 'react';
import type { BoardAnimation } from '../../board/index.js';
import { GUIDED_REFUSED_BUBBLE_THRESHOLD } from '../config/index.js';
import type { AdventureLevel } from '../model/types.js';
import { useGuidedStageAdvance } from './useGuidedStageAdvance.js';
import {
  isLevelGuided,
  useGuidedIdleTimer,
  useGuidedStepDerived,
  useGuidedTapValidator,
} from './useGuidedStagesHelpers.js';

export { isLevelGuided };

export interface UseGuidedStagesParams {
  readonly level: AdventureLevel;
  readonly enabled: boolean;
  readonly onTriggerAnimation?: (anim: BoardAnimation) => void;
  readonly onRefusedTap?: () => void;
}

function buildGuidedReturn(p: {
  readonly isGuided: boolean;
  readonly levelId: string;
  readonly stageIndex: number;
  readonly totalStages: number;
  readonly currentStep: ReturnType<typeof useGuidedStagesHelpersStep>;
  readonly isFinalStage: boolean;
  readonly adv: ReturnType<typeof useGuidedStageAdvance>;
  readonly tap: ReturnType<typeof useGuidedTapValidator>;
  readonly derived: ReturnType<typeof useGuidedStepDerived>;
}) {
  return {
    isGuided: p.isGuided,
    stageIndex: p.stageIndex,
    totalStages: p.totalStages,
    currentStep: p.currentStep,
    stageKey: p.isGuided ? `${p.levelId}-stage-${p.stageIndex}` : undefined,
    isFinalStage: p.isFinalStage,
    isTransitioning: p.adv.isTransitioning,
    isStageFading: p.adv.isStageFading,
    effectiveConfig: p.derived.effectiveConfig,
    forceBubble: p.derived.forceBubble,
    guidedBubbleKey: p.derived.forceBubble ? (p.currentStep?.bubbleKey ?? null) : null,
    completedRecently: p.adv.completedRecently,
    completedMessageKey: p.adv.completedMessageKey,
    validateTap: p.tap.validateTap,
    handleStageSquareFormed: p.adv.handleStageSquareFormed,
    getPulsingCells: p.derived.getPulsingCells,
    getIdleHintPoint: p.derived.getIdleHintPoint,
  };
}

function useGuidedStagesHelpersStep(level: AdventureLevel, isGuided: boolean, stageIndex: number) {
  return isGuided ? (level.tutorial[stageIndex] ?? null) : null;
}

export function useGuidedStages(params: UseGuidedStagesParams) {
  const { level, enabled, onTriggerAnimation, onRefusedTap } = params;
  const isGuided = isLevelGuided(level);
  const [stageIndex, setStageIndex] = useState(0);
  const [idleMs, setIdleMs] = useState(0);
  const currentStep = useGuidedStagesHelpersStep(level, isGuided, stageIndex);
  const isFinalStage = !isGuided || stageIndex >= level.tutorial.length - 1;
  const tap = useGuidedTapValidator({
    isGuided,
    currentStep,
    onRefusedTap,
    onTriggerAnimation,
    setIdleMs,
  });
  const adv = useGuidedStageAdvance({
    isGuided,
    levelId: level.id,
    stageIndex,
    currentStep,
    isFinalStage,
    tap,
    setStageIndex,
    setIdleMs,
  });
  useGuidedIdleTimer(
    isGuided && enabled && !adv.isTransitioning && Boolean(currentStep),
    setIdleMs,
  );
  const derived = useGuidedStepDerived({
    level,
    currentStep,
    showPulsing: tap.showPulsing,
    consecutiveRefused: tap.consecutiveRefused,
    idleMs,
    threshold: GUIDED_REFUSED_BUBBLE_THRESHOLD,
    stagePromptVisible: adv.stagePromptVisible,
  });

  return buildGuidedReturn({
    isGuided,
    levelId: level.id,
    stageIndex,
    totalStages: level.tutorial.length,
    currentStep,
    isFinalStage,
    adv,
    tap,
    derived,
  });
}
