import type { LevelConfig } from '../../config/index.js';
import type { PuzzleValidationResult } from './types.js';
import { solvePuzzle } from './solvePuzzle.js';

export function validatePuzzle(config: LevelConfig): PuzzleValidationResult {
  const solverRes = solvePuzzle(config);
  const reasons: string[] = [];

  if (!solverRes.isPlayable) {
    reasons.push('Puzzle is unplayable: target cannot be reached');
  }
  if (!config.stars || config.stars.three !== solverRes.optimum) {
    reasons.push(
      `stars.three (${config.stars?.three}) does not match optimum (${solverRes.optimum})`,
    );
  }
  if (solverRes.optimum >= solverRes.greedyMoves) {
    reasons.push(
      `optimum (${solverRes.optimum}) must be strictly less than greedy moves (${solverRes.greedyMoves})`,
    );
  }
  if (solverRes.optimalCount > 6) {
    reasons.push(`Too many optimal solutions (${solverRes.optimalCount} > 6)`);
  }

  return {
    ...solverRes,
    isValid: reasons.length === 0,
    reasons,
  };
}
