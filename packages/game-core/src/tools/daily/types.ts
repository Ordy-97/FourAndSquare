import { z } from 'zod';
import {
  boardModifierSchema,
  customObjectiveSchema,
  pointSchema,
  squareSizesSchema,
} from '../../config/index.js';
import { DAILY_FAMILY_IDS } from './dailyConfig.js';

export const dailyFamilyIdSchema = z.enum(DAILY_FAMILY_IDS);

export const dailyPuzzleEntrySchema = z.object({
  id: z.string().regex(/^d2-\d{3}$/),
  family: dailyFamilyIdSchema,
  families: z.array(dailyFamilyIdSchema).min(1).max(2),
  tier: z.number().int().min(1).max(5),
  nbRow: z.union([z.literal(6), z.literal(7)]),
  nbCol: z.union([z.literal(6), z.literal(7)]),
  totalPoint: z.number().int().min(0).max(20),
  coups: z.number().int().min(5).max(6),
  optimum: z.number().int().min(4).max(5),
  greedyMoves: z.number().int().min(1),
  optimalCount: z.number().int().min(1).max(2),
  decoyCount: z.number().int().min(2),
  difficulty: z.number().min(0).max(100),
  botSolveRate: z.number().min(0).max(1),
  preList: z.array(pointSchema).min(3),
  sampleSolution: z.array(pointSchema).min(4).max(5),
  inactiveDots: z.array(pointSchema).optional(),
  pointToHit: pointSchema.nullable().optional(),
  modifiers: z.array(boardModifierSchema).optional(),
  objective: customObjectiveSchema.optional(),
  allowTilted: z.boolean().optional(),
  squareSizes: squareSizesSchema.optional(),
});

export type DailyPuzzleEntry = z.infer<typeof dailyPuzzleEntrySchema>;

export const dailyPuzzlePoolSchema = z.object({
  version: z.literal(2),
  epochUtc: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  puzzles: z.array(dailyPuzzleEntrySchema).min(1),
});

export type DailyPuzzlePoolV2 = z.infer<typeof dailyPuzzlePoolSchema>;
