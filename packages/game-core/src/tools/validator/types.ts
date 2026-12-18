import type { PrePlacedDot } from '../../config/index.js';
import type { Point } from '../../grid/index.js';

export type ValidationRule =
  | 'minPoints'
  | 'movesCeiling'
  | 'iaLevel'
  | 'secondsCoherence'
  | 'starOrdering'
  | 'pointsInGrid'
  | 'dotsOverlap'
  | 'pureForbidsGifted'
  | 'tideReachability'
  | 'puzzleGreedy'
  | 'turnTimerMode'
  | 'tutorialSteps'
  | 'starSlotsGold';

export interface TutorialStepMetadata {
  readonly id: string;
  readonly preList?: readonly PrePlacedDot[];
  readonly allowedCells?: readonly Point[];
}

export interface LevelMetadata {
  readonly id?: string;
  readonly number?: number;
  readonly pacing?: string;
  readonly rawConfig?: Record<string, unknown>;
  readonly tutorialSteps?: readonly TutorialStepMetadata[];
}

export interface LevelValidationIssue {
  readonly rule: ValidationRule;
  readonly levelId?: string;
  readonly levelNumber?: number;
  readonly message: string;
}

export interface LevelValidationResult {
  readonly valid: boolean;
  readonly issues: readonly LevelValidationIssue[];
}
