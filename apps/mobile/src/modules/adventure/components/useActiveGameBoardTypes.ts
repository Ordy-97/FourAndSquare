import type { AdaptiveTuning, BonusId, GameState } from '@fourandsquare/game-core';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import type { SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import type { usePreSessionOnboarding } from './useActiveBoardOnboarding.js';

export interface GameOverContext {
  readonly history: readonly GameState[];
  readonly bonusUsed: readonly BonusId[];
}

export interface UseActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptId?: string;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly onGameOver: (
    state: GameState,
    metrics?: OnboardingAttemptMetrics,
    context?: GameOverContext,
  ) => void;
  readonly isEntranceAnimating?: boolean;
  readonly showAbandonDialog?: boolean;
  readonly isObjectiveModalOpen?: boolean;
  readonly sequencePhase?: SequencePhase;
  readonly playResult?: ApplyLevelResultOutput | null;
}

export function buildGuidedProgress(guided: ReturnType<typeof usePreSessionOnboarding>['guided']) {
  if (!guided.isGuided || guided.totalStages <= 1) return null;
  return {
    stageIndex: guided.stageIndex,
    totalStages: guided.totalStages,
    completed: guided.completedRecently,
  };
}
