import { z } from 'zod';
import { MAX_IA_LEVEL, MIN_IA_LEVEL } from './constants.js';
import { gameModeSchema } from './gameMode.js';
import { victoryConditionSchema } from './victoryCondition.js';
import { pointSchema, prePlacedDotSchema } from './point.js';
import { boardModifierSchema } from './modifiers.js';
import { bonusPolicySchema } from './bonusPolicy.js';
import { customObjectiveSchema } from './objectives.js';
import { starSlotsSchema } from './motifs.js';
import { squareSizesSchema, validateGridShapeAndSizes } from './squareSizes.js';

export { pointSchema, prePlacedDotSchema } from './point.js';
export type { PrePlacedDot } from './point.js';
export { boardModifierSchema } from './modifiers.js';
export type { BoardModifier } from './modifiers.js';
export { bonusPolicySchema } from './bonusPolicy.js';
export type { BonusPolicy, BonusId } from './bonusPolicy.js';
export { customObjectiveSchema } from './objectives.js';
export type { CustomObjective } from './objectives.js';

export const starMetricSchema = z.enum(['moves', 'seconds', 'margin']);
export type StarMetric = z.infer<typeof starMetricSchema>;

export const starCriteriaSchema = z
  .object({
    metric: starMetricSchema.default('moves'),
    two: z.number().int().nonnegative(),
    three: z.number().int().nonnegative(),
  })
  .refine(
    (val) => {
      if (val.metric === 'moves' || val.metric === 'seconds') {
        return val.three < val.two;
      }
      return val.three > val.two;
    },
    {
      message: "Pour 'moves' et 'seconds', three < two ; pour 'margin', three > two",
      path: ['three'],
    },
  );

export type StarCriteria = z.infer<typeof starCriteriaSchema>;

export const aiStyleSchema = z.enum(['balanced', 'racer', 'blocker']);
export type AiStyle = z.infer<typeof aiStyleSchema>;

const baseLevelConfigSchema = z.object({
  nbCol: z
    .number({
      error: (issue) =>
        issue.code === 'invalid_type' && issue.input === undefined
          ? 'nbCol is required'
          : 'nbCol must be a number',
    })
    .int('nbCol must be an integer')
    .positive('nbCol must be positive'),
  nbRow: z
    .number({
      error: (issue) =>
        issue.code === 'invalid_type' && issue.input === undefined
          ? 'nbRow is required'
          : 'nbRow must be a number',
    })
    .int('nbRow must be an integer')
    .positive('nbRow must be positive'),
  only: z.boolean().default(false),
  iaLevel: z.number().int().min(MIN_IA_LEVEL).max(MAX_IA_LEVEL).default(0),
  aiStyle: aiStyleSchema.default('balanced').optional(),
  totalTime: z.number().nonnegative().default(0),
  turnTimer: z.number().int().positive().optional(),
  coups: z.number().int('coups must be an integer').min(1, 'coups must be at least 1').optional(),
  totalPoint: z.number().int().nonnegative().default(0),
  inactiveDots: z.array(pointSchema).default([]),
  pointToHit: pointSchema.nullable().optional().default(null),
  preList: z.array(prePlacedDotSchema).default([]),
  stars: starCriteriaSchema.optional(),
  victoryCondition: victoryConditionSchema.default('maxSquares'),
  mode: gameModeSchema.default('normal'),
  modifiers: z.array(boardModifierSchema).default([]),
  bonusPolicy: bonusPolicySchema.optional(),
  objective: customObjectiveSchema.optional(),
  capture: z.object({ goldCount: z.number().int().positive() }).optional(),
  shape: z
    .object({
      shape: z.enum(['tilted', 'size3']),
      count: z.number().int().positive().default(1),
    })
    .optional(),
  doubleSquare: z.object({ count: z.number().int().positive().default(1) }).optional(),
  survive: z.object({ turns: z.number().int().positive() }).optional(),
  allowTilted: z.boolean().optional(),
  squareSizes: squareSizesSchema.optional(),
  starSlots: starSlotsSchema.optional(),
});

export const levelConfigSchema = baseLevelConfigSchema.superRefine((cfg, ctx) => {
  validateGridShapeAndSizes(cfg, ctx);
  if (cfg.starSlots?.motif === 'gold') {
    const hasGold = cfg.modifiers.some((m) => m.type === 'gold');
    if (!hasGold) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Motif 'gold' cannot be assigned to a level without a gold modifier",
        path: ['starSlots', 'motif'],
      });
    }
  }
  if (cfg.starSlots && cfg.starSlots.challenge.kind !== 'noBonus') {
    if (cfg.starSlots.challenge.value === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Challenge value is required unless kind is noBonus',
        path: ['starSlots', 'challenge', 'value'],
      });
    }
  }
});

export type LevelConfigInput = z.input<typeof levelConfigSchema>;
export type LevelConfig = z.infer<typeof levelConfigSchema>;

export function parseLevelConfig(input: unknown): LevelConfig {
  return levelConfigSchema.parse(input);
}
