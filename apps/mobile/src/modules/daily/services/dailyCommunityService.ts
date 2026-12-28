import { z } from 'zod';
import { supabase } from '../../../services/supabaseClient.js';
import { getOrCreateDeviceId } from '../../../shared/device/index.js';

export interface SubmitDailyResultInput {
  readonly dailyDate: string;
  readonly solved: boolean;
  readonly moves: number;
  readonly stars: number;
  readonly attempts: number;
  readonly totalTimeMs?: number;
  readonly puzzleId?: string;
  readonly family?: string;
  readonly hintUsed?: boolean;
}

export const dailyLeaderboardEntrySchema = z.object({
  rank: z.number().int().positive(),
  pseudo: z.string().nullable().default(null),
  avatarSeed: z.string().nullable().default(null),
  equippedCosmetics: z
    .object({
      frame: z.string().nullable().optional(),
      title: z.string().nullable().optional(),
      badges: z.array(z.string()).optional(),
    })
    .optional()
    .default({}),
  attempts: z.number().int().positive(),
  totalTimeMs: z.number().int().nonnegative(),
  moves: z.number().int().positive(),
  stars: z.number().int().min(1).max(3),
  isMe: z.boolean().default(false),
});

export const dailyLeaderboardResultSchema = z.object({
  date: z.string().min(1),
  totalCount: z.number().int().nonnegative(),
  entries: z.array(dailyLeaderboardEntrySchema),
  me: dailyLeaderboardEntrySchema.nullable().default(null),
  signedIn: z.boolean().default(false),
  hasPseudo: z.boolean().default(false),
  serverNow: z.string().optional(),
});

export type DailyLeaderboardEntry = z.infer<typeof dailyLeaderboardEntrySchema>;
export type DailyLeaderboardResult = z.infer<typeof dailyLeaderboardResultSchema>;

export function formatDailyDuration(ms: number): string {
  if (ms <= 0) return '';
  const totalSec = Math.max(1, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec} s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export async function submitDailyResult(input: SubmitDailyResultInput): Promise<void> {
  if (!input.solved || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  const totalTimeMs = Math.max(1, Math.round(input.totalTimeMs ?? 1000));
  try {
    await supabase.rpc('daily_submit_result', {
      p_date: input.dailyDate,
      p_device_id: getOrCreateDeviceId(),
      p_moves: input.moves,
      p_stars: input.stars,
      p_attempts: input.attempts,
      p_total_time_ms: totalTimeMs,
      p_puzzle_id: input.puzzleId ?? null,
      p_family: input.family ?? null,
      p_hint_used: input.hintUsed ?? null,
    });
  } catch {
    // Offline-safe: ignore community sync errors
  }
}

export async function fetchDailySolveRate(dailyDate: string): Promise<number | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  try {
    const { data, error } = await supabase.rpc('get_daily_solve_rate', { p_date: dailyDate });
    if (error || !Array.isArray(data) || data.length === 0) return null;
    const row = data[0] as { readonly solve_rate_pct?: number | null };
    return typeof row?.solve_rate_pct === 'number' ? row.solve_rate_pct : null;
  } catch {
    return null;
  }
}

export async function fetchDailyLeaderboard(
  dailyDate?: string,
  limit = 50,
): Promise<DailyLeaderboardResult | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  try {
    const { data, error } = await supabase.rpc('daily_get_leaderboard', {
      p_date: dailyDate ?? null,
      p_limit: limit,
      p_device_id: getOrCreateDeviceId(),
    });
    if (error || !data) return null;
    const parsed = dailyLeaderboardResultSchema.safeParse(data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
