import { z } from 'zod';

export const STATS_STORAGE_KEY = 'fourandsquare_adventure_stats_v1';
export const STATS_SCHEMA_VERSION = 1;
export const LEGACY_PITY_KEY = 'fourandsquare_pity_timer_v1';

export const levelStatsSchema = z.object({
  attempts: z.number().int().nonnegative().default(0),
  victories: z.number().int().nonnegative().default(0),
  consecutiveFailures: z.number().int().nonnegative().default(0),
  bestStars: z.number().int().min(0).max(3).default(0),
  totalMoves: z.number().int().nonnegative().default(0),
  /** Nombre moyen de coups par tentative terminée (totalMoves / attempts). */
  averageMoves: z.number().nonnegative().default(0),
  totalDurationMs: z.number().int().nonnegative().default(0),
  /** Durée moyenne en ms par tentative terminée (totalDurationMs / attempts). */
  averageDurationMs: z.number().nonnegative().default(0),
});

export type LevelStats = z.infer<typeof levelStatsSchema>;

export const adventureStatsSchema = z.object({
  levels: z.record(z.string(), levelStatsSchema).default({}),
  hasClosed3x3: z.boolean().default(false),
  bestMovesByLevel: z.record(z.string(), z.number().int().positive()).default({}),
});

export type AdventureStats = z.infer<typeof adventureStatsSchema>;

export interface RecordResultInput {
  readonly isVictory: boolean;
  readonly movesCount: number;
  readonly durationMs: number;
  readonly starsEarned?: number;
}
