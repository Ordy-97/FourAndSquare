import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import {
  buildDailyChallengePushPayload,
  isDailyChallengeCandidate,
  isEligibleForDailyChallengePush,
  toUtcDateKey,
} from './dailyChallengeEligibility.ts';
import { sendOne } from './handlers.ts';
import type { PushSubscriptionRow } from './types.ts';

interface SolvedIds {
  readonly solvedDeviceIds: Set<string>;
  readonly solvedUserIds: Set<string>;
}

export interface DailyChallengeDispatchStats {
  readonly eligible: number;
  readonly sent: number;
  readonly failed: number;
  readonly pruned: number;
}

const EMPTY_STATS: DailyChallengeDispatchStats = { eligible: 0, sent: 0, failed: 0, pruned: 0 };

async function fetchTodaySolvedIds(
  supabase: SupabaseClient,
  utcDateKey: string,
): Promise<SolvedIds | null> {
  const { data, error } = await supabase
    .from('daily_results')
    .select('device_id, auth_user_id')
    .eq('daily_date', utcDateKey)
    .eq('solved', true);
  if (error || !Array.isArray(data)) return null;

  const solvedDeviceIds = new Set<string>();
  const solvedUserIds = new Set<string>();
  for (const row of data as { device_id?: string | null; auth_user_id?: string | null }[]) {
    if (row.device_id) solvedDeviceIds.add(row.device_id);
    if (row.auth_user_id) solvedUserIds.add(row.auth_user_id);
  }
  return { solvedDeviceIds, solvedUserIds };
}

async function claimDailySlot(
  supabase: SupabaseClient,
  subId: string,
  utcDateKey: string,
  messageKey: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('push_subscriptions')
    .update({ last_daily_notified_date: utcDateKey, last_daily_message_key: messageKey })
    .eq('id', subId)
    .or(`last_daily_notified_date.is.null,last_daily_notified_date.neq.${utcDateKey}`)
    .select('id');
  return Boolean(!error && Array.isArray(data) && data.length > 0);
}

async function sendOneDailyChallenge(
  supabase: SupabaseClient,
  sub: PushSubscriptionRow,
  now: Date,
  utcDateKey: string,
): Promise<'sent' | 'failed' | 'pruned' | 'skipped'> {
  const payload = buildDailyChallengePushPayload(sub, now);
  const claimed = await claimDailySlot(supabase, sub.id, utcDateKey, payload.messageKey);
  if (!claimed) return 'skipped';

  const res = await sendOne(sub, payload, supabase);
  if (res.ok) return 'sent';
  if (res.pruned) return 'pruned';

  await supabase
    .from('push_subscriptions')
    .update({
      last_daily_notified_date: sub.last_daily_notified_date ?? null,
      last_daily_message_key: sub.last_daily_message_key ?? null,
    })
    .eq('id', sub.id);
  return 'failed';
}

export async function dispatchDailyChallengeAlerts(
  supabase: SupabaseClient,
  rows: readonly PushSubscriptionRow[],
  now: Date,
): Promise<DailyChallengeDispatchStats> {
  const utcDateKey = toUtcDateKey(now);
  const candidates = rows.filter((sub) => isDailyChallengeCandidate(sub, now, utcDateKey));
  if (candidates.length === 0) return EMPTY_STATS;

  const solved = await fetchTodaySolvedIds(supabase, utcDateKey);
  if (!solved) return EMPTY_STATS;

  const eligible = candidates.filter((sub) =>
    isEligibleForDailyChallengePush({ sub, now, utcDateKey, ...solved }),
  );
  let sent = 0;
  let failed = 0;
  let pruned = 0;
  for (const sub of eligible) {
    const outcome = await sendOneDailyChallenge(supabase, sub, now, utcDateKey);
    if (outcome === 'sent') sent += 1;
    else if (outcome === 'failed') failed += 1;
    else if (outcome === 'pruned') {
      failed += 1;
      pruned += 1;
    }
  }
  return { eligible: eligible.length, sent, failed, pruned };
}
