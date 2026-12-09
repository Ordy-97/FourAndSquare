import { z } from 'zod';
import { pointSchema } from '../../config/index.js';

export const dailyPuzzleEntrySchema = z.object({
  id: z.string().min(1),
  tier: z.number().int().min(0).max(6),
  nbRow: z.union([z.literal(5), z.literal(6)]),
  nbCol: z.union([z.literal(5), z.literal(6)]),
  totalPoint: z.number().int().min(1).max(10),
  coups: z.number().int().min(1).max(12),
  optimum: z.number().int().min(1).max(10),
  greedyMoves: z.number().int().min(1),
  optimalCount: z.number().int().min(1),
  preList: z.array(pointSchema).min(3),
  sampleSolution: z.array(pointSchema).min(1),
});

export type DailyPuzzleEntry = z.infer<typeof dailyPuzzleEntrySchema>;

export const dailyPuzzlePoolSchema = z.object({
  version: z.literal(1),
  epochUtc: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  puzzles: z.array(dailyPuzzleEntrySchema).min(1),
});

export type DailyPuzzlePoolV1 = z.infer<typeof dailyPuzzlePoolSchema>;
