import { supabase } from '../../../services/supabaseClient.js';
import { getOrCreateDeviceId } from '../../../shared/device/index.js';

export interface SubmitDailyResultInput {
  readonly dailyDate: string;
  readonly solved: boolean;
  readonly moves: number;
  readonly stars: number;
  readonly attempts: number;
}

export async function submitDailyResult(input: SubmitDailyResultInput): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  try {
    await supabase.from('daily_results').insert({
      daily_date: input.dailyDate,
      device_id: getOrCreateDeviceId(),
      solved: input.solved,
      moves: input.moves,
      stars: input.stars,
      attempts: input.attempts,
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
