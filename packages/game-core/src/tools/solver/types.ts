import type { Point } from '../../grid/index.js';

export interface PuzzleSolverResult {
  readonly isPlayable: boolean;
  readonly optimum: number;
  readonly optimalCount: number;
  readonly optimalSolutions: readonly (readonly Point[])[];
  readonly greedyMoves: number;
}

export interface PuzzleValidationResult extends PuzzleSolverResult {
  readonly isValid: boolean;
  readonly reasons: readonly string[];
}
