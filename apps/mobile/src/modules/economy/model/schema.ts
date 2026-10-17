import { z } from 'zod';
import { INITIAL_LIVES, MAX_LIVES } from '../config/index.js';

export const levelRecordSchema = z.object({
  stars: z.number().int().min(0).max(3),
});

export const economyDataSchema = z.object({
  xp: z.number().int().nonnegative(),
  coins: z.number().int().nonnegative(),
  lives: z.number().int().min(0).max(MAX_LIVES),
  lastLifeLostTimestamp: z.number().nullable(),
  completedLevels: z.record(z.string(), levelRecordSchema),
});

export type LevelRecord = z.infer<typeof levelRecordSchema>;
export type EconomyData = z.infer<typeof economyDataSchema>;

export const defaultEconomyData: EconomyData = {
  xp: 0,
  coins: 0,
  lives: INITIAL_LIVES,
  lastLifeLostTimestamp: null,
  completedLevels: {},
};
