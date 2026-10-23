import { z } from 'zod';
import { gameModeSchema } from './gameMode.js';
import { victoryConditionSchema } from './victoryCondition.js';
import { MAX_IA_LEVEL, MIN_IA_LEVEL } from './constants.js';

export const pointSchema = z.object({
  row: z.number().int().nonnegative(),
  col: z.number().int().nonnegative(),
});

export const prePlacedDotSchema = z.object({
  id: z.string().optional(),
  point: pointSchema,
  player: z.enum(['player1', 'player2']),
});

export const levelConfigSchema = z.object({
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
  totalTime: z.number().nonnegative().default(0),
  coups: z.number().int('coups must be an integer').min(1, 'coups must be at least 1').optional(),
  totalPoint: z.number().int().nonnegative().default(0),
  inactiveDots: z.array(pointSchema).default([]),
  pointToHit: pointSchema.nullable().optional().default(null),
  preList: z.array(prePlacedDotSchema).default([]),
  coup2: z.number().int().nonnegative().default(0),
  coup3: z.number().int().nonnegative().default(0),
  victoryCondition: victoryConditionSchema.default('maxSquares'),
  mode: gameModeSchema.default('normal'),
});

export type LevelConfigInput = z.input<typeof levelConfigSchema>;
export type LevelConfig = z.infer<typeof levelConfigSchema>;
export type PrePlacedDot = z.infer<typeof prePlacedDotSchema>;

export function parseLevelConfig(input: unknown): LevelConfig {
  return levelConfigSchema.parse(input);
}
