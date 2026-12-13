import type { LevelConfig } from '../../config/index.js';
import {
  checkAiExplicit,
  checkMinPoints,
  checkMovesCeiling,
  checkSecondsMetric,
  checkSprintMetric,
  checkStarOrdering,
  checkStarSlotsGold,
} from './rulesBasic.js';
import {
  checkDotsOverlap,
  checkPointsInGrid,
  checkPureForbidsGifted,
  checkPuzzleGreedy,
  checkTideReachability,
  checkTurnTimerMode,
} from './rulesV2.js';
import { checkTutorialSteps } from './rulesTutorial.js';
import type { LevelMetadata, LevelValidationIssue, LevelValidationResult } from './types.js';

export { computeMinPointsForSquares } from './minPoints.js';
export type {
  LevelMetadata,
  LevelValidationIssue,
  LevelValidationResult,
  TutorialStepMetadata,
  ValidationRule,
} from './types.js';

export function validateLevel(config: LevelConfig, meta?: LevelMetadata): LevelValidationResult {
  const issues: LevelValidationIssue[] = [
    ...checkMinPoints(config, meta),
    checkMovesCeiling(config, meta),
    checkAiExplicit(config, meta),
    checkSecondsMetric(config, meta),
    checkSprintMetric(config, meta),
    checkStarOrdering(config, meta),
    checkStarSlotsGold(config, meta),
    ...checkPointsInGrid(config, meta),
    ...checkDotsOverlap(config, meta),
    checkPureForbidsGifted(config, meta),
    ...checkTideReachability(config, meta),
    checkTurnTimerMode(config, meta),
    checkPuzzleGreedy(config, meta),
    ...checkTutorialSteps(config, meta),
  ].filter((x): x is LevelValidationIssue => x !== null);

  return { valid: issues.length === 0, issues };
}
