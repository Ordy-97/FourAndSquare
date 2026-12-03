import { z } from 'zod';
import {
  isPointInBounds,
  pointToKey,
  type LevelConfig,
  type Point,
} from '@fourandsquare/game-core';

interface StepWithCells {
  readonly id: string;
  readonly preList?: readonly { readonly point: Point }[];
  readonly allowedCells?: readonly Point[];
}

function addCustomIssue(ctx: z.RefinementCtx, message: string, idx: number): void {
  ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: ['tutorial', idx] });
}

function collectPreKeys(
  step: StepWithCells,
  idx: number,
  config: LevelConfig,
  ctx: z.RefinementCtx,
): Set<string> {
  const preKeys = new Set<string>();
  for (const pre of step.preList ?? []) {
    if (!isPointInBounds(pre.point, config.nbRow, config.nbCol)) {
      addCustomIssue(ctx, `Tutorial step '${step.id}' preList point out of bounds`, idx);
    }
    const key = pointToKey(pre.point);
    if (preKeys.has(key)) addCustomIssue(ctx, `Duplicate preList point in '${step.id}'`, idx);
    preKeys.add(key);
  }
  return preKeys;
}

function validateAllowedCells(params: {
  readonly step: StepWithCells;
  readonly idx: number;
  readonly config: LevelConfig;
  readonly blockedKeys: Set<string>;
  readonly ctx: z.RefinementCtx;
}): void {
  const { step, idx, config, blockedKeys, ctx } = params;
  const allowedKeys = new Set<string>();
  for (const pt of step.allowedCells ?? []) {
    if (!isPointInBounds(pt, config.nbRow, config.nbCol)) {
      addCustomIssue(ctx, `Tutorial step '${step.id}' allowedCell out of bounds`, idx);
    }
    const key = pointToKey(pt);
    if (allowedKeys.has(key)) addCustomIssue(ctx, `Duplicate allowedCell in '${step.id}'`, idx);
    if (blockedKeys.has(key)) {
      addCustomIssue(ctx, `Tutorial step '${step.id}' allowedCell overlaps occupied dot`, idx);
    }
    allowedKeys.add(key);
  }
}

export function validateTutorialStepsRefine(
  lvl: { readonly tutorial: readonly StepWithCells[]; readonly config: LevelConfig },
  ctx: z.RefinementCtx,
): void {
  const inactiveKeys = new Set((lvl.config.inactiveDots ?? []).map(pointToKey));
  lvl.tutorial.forEach((step, idx) => {
    const preKeys = collectPreKeys(step, idx, lvl.config, ctx);
    const blockedKeys = new Set([...preKeys, ...inactiveKeys]);
    validateAllowedCells({ step, idx, config: lvl.config, blockedKeys, ctx });
  });
}
