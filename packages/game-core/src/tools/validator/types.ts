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
  | 'puzzleGreedy';

export interface LevelMetadata {
  readonly id?: string;
  readonly number?: number;
  readonly pacing?: string;
  readonly rawConfig?: Record<string, unknown>;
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
