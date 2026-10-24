export type ValidationRule =
  'minPoints' | 'movesCeiling' | 'iaLevel' | 'secondsCoherence' | 'starOrdering';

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
