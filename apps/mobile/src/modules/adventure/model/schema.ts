import { z } from 'zod';
import { parseLevelConfig, type LevelConfig } from '@fourandsquare/game-core';

export const tutorialStepSchema = z.object({
  id: z.string().min(1),
  intent: z.enum(['build', 'complete', 'block', 'chain', 'best']),
  idleMs: z.number().int().nonnegative().default(4000),
  bubbleMs: z.number().int().nonnegative().default(8000),
  bubbleKey: z.string().min(1),
  completeWhen: z.enum(['pointPlaced', 'squareFormed', 'blocked', 'chained']),
});

export const adventureLevelSchema = z
  .object({
    id: z.string().min(1),
    number: z.number().int().positive(),
    chapterId: z.string().min(1),
    nameKey: z.string().min(1),
    showAids: z.boolean().default(false),
    consumesLife: z.boolean().default(true),
    tutorial: z.array(tutorialStepSchema).default([]),
    introBubbleKey: z.string().optional(),
    config: z.unknown().transform((val, ctx): LevelConfig => {
      try {
        return parseLevelConfig(val);
      } catch (err: unknown) {
        if (
          err &&
          typeof err === 'object' &&
          'issues' in err &&
          Array.isArray((err as { issues: unknown[] }).issues)
        ) {
          const issues = (err as { issues: { path: (string | number)[]; message: string }[] })
            .issues;
          for (const issue of issues) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: issue.message,
              path: issue.path,
            });
          }
          return z.NEVER;
        }
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: err instanceof Error ? err.message : 'Invalid level config',
        });
        return z.NEVER;
      }
    }),
  })
  .refine(
    (lvl) => {
      const { coup2, coup3, victoryCondition } = lvl.config;
      if (coup2 > 0 && coup3 > 0) {
        if (victoryCondition === 'maxSquares') {
          return coup3 > coup2;
        }
        return coup3 < coup2;
      }
      return true;
    },
    {
      message: 'Star criteria invalid: coup3 and coup2 ordering mismatch',
      path: ['config', 'coup3'],
    },
  );

export const chapterUnlockRequirementSchema = z
  .object({
    starsRequired: z.number().int().nonnegative(),
    coinsPrice: z.number().int().nonnegative(),
  })
  .nullable();

export const chapterSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  titleKey: z.string().min(1),
  colorKey: z.string().min(1),
  unlockRequirement: chapterUnlockRequirementSchema.default(null),
  levels: z.array(adventureLevelSchema).min(1),
});

export const adventureDataSchema = z.object({
  boughtChapters: z.array(z.string()),
});
