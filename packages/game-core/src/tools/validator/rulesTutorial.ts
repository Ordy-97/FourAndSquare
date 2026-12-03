import type { LevelConfig } from '../../config/index.js';
import { isPointInBounds, pointToKey, type Point } from '../../grid/index.js';
import type { LevelMetadata, LevelValidationIssue, TutorialStepMetadata } from './types.js';

function makeIssue(meta: LevelMetadata | undefined, message: string): LevelValidationIssue {
  return {
    rule: 'tutorialSteps',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message,
  };
}

function validatePointsBounds(
  points: readonly Point[],
  label: string,
  config: LevelConfig,
  meta: LevelMetadata | undefined,
): LevelValidationIssue[] {
  const issues: LevelValidationIssue[] = [];
  for (const pt of points) {
    if (!isPointInBounds(pt, config.nbRow, config.nbCol)) {
      issues.push(
        makeIssue(meta, `Tutorial ${label} point (${pt.row},${pt.col}) is outside grid bounds`),
      );
    }
  }
  return issues;
}

function validateUniqueKeys(
  points: readonly Point[],
  label: string,
  meta: LevelMetadata | undefined,
): { keys: Set<string>; issues: LevelValidationIssue[] } {
  const keys = new Set<string>();
  const issues: LevelValidationIssue[] = [];
  for (const pt of points) {
    const key = pointToKey(pt);
    if (keys.has(key)) {
      issues.push(makeIssue(meta, `Duplicate point (${pt.row},${pt.col}) in ${label}`));
    }
    keys.add(key);
  }
  return { keys, issues };
}

function validateSingleStep(
  step: TutorialStepMetadata,
  config: LevelConfig,
  meta: LevelMetadata | undefined,
): LevelValidationIssue[] {
  const prePts = (step.preList ?? []).map((d) => d.point);
  const allowedPts = step.allowedCells ?? [];
  const issues: LevelValidationIssue[] = [
    ...validatePointsBounds(prePts, `step '${step.id}' preList`, config, meta),
    ...validatePointsBounds(allowedPts, `step '${step.id}' allowedCells`, config, meta),
  ];

  const preCheck = validateUniqueKeys(prePts, `step '${step.id}' preList`, meta);
  const allowedCheck = validateUniqueKeys(allowedPts, `step '${step.id}' allowedCells`, meta);
  issues.push(...preCheck.issues, ...allowedCheck.issues);

  const blockedKeys = new Set((config.inactiveDots ?? []).map(pointToKey));
  for (const pt of allowedPts) {
    const key = pointToKey(pt);
    if (preCheck.keys.has(key) || blockedKeys.has(key)) {
      issues.push(
        makeIssue(meta, `Tutorial step '${step.id}' allowedCell (${pt.row},${pt.col}) is occupied`),
      );
    }
  }
  return issues;
}

export function checkTutorialSteps(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue[] {
  const steps = meta?.tutorialSteps;
  if (!steps || steps.length === 0) return [];
  return steps.flatMap((step) => validateSingleStep(step, config, meta));
}
