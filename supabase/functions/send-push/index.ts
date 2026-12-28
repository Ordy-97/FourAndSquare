import webpush from 'npm:web-push@3.6.7';
import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { CORS_HEADERS, handleTestPush, jsonRes, sendOne, type RequestPayload } from './handlers.ts';
import { dispatchDailyChallengeAlerts } from './dailyChallengeAlert.ts';
import { dispatchSundayLeagueAlerts } from './leagueAlert.ts';
import { pickContextualMessage } from './messages.ts';
import { computeDaysInactive, isSubscriptionEligible } from './schedule.ts';
import type { PushScenario, PushSubscriptionRow } from './types.ts';

function initVapid(): void {
  let subject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:don6ordy@gmail.com';
  if (!subject.startsWith('mailto:') && !subject.startsWith('https://')) {
    subject = `mailto:${subject}`;
  }
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
  if (publicKey && privateKey) {
    webpush.setVapidDetails(subject, publicKey, privateKey);
  }
}

async function parseBody(req: Request): Promise<RequestPayload> {
  if (req.method !== 'POST') return {};
  try {
    return (await req.json()) as RequestPayload;
  } catch {
    return {};
  }
}

async function dispatchScheduledSub(
  sub: PushSubscriptionRow,
  now: Date,
  supabase: SupabaseClient,
  requestedScenario: PushScenario = 'auto',
) {
  const effectiveScenario =
    requestedScenario === 'daily_challenge' && sub.current_level < 4 ? 'auto' : requestedScenario;
  const payload = pickContextualMessage(
    {
      locale: sub.locale === 'en' ? 'en' : 'fr',
      currentLevel: sub.current_level,
      winStreak: sub.win_streak,
      lives: sub.lives,
      isArenaUnlocked: sub.is_arena_unlocked,
      daysInactive: computeDaysInactive(sub.last_played_at, now.getTime()),
      lastMessageKey: sub.last_message_key,
    },
    { scenario: effectiveScenario },
  );
  const res = await sendOne(sub, payload, supabase);
  if (res.ok) {
    await supabase
      .from('push_subscriptions')
      .update({ last_notified_at: now.toISOString(), last_message_key: payload.messageKey })
      .eq('id', sub.id);
  }
  return res;
}

async function dispatchEligibleSubs(
  eligible: readonly PushSubscriptionRow[],
  now: Date,
  supabase: SupabaseClient,
  requestedScenario: PushScenario,
) {
  const prunedIds = new Set<string>();
  let sent = 0;
  let failed = 0;
  let pruned = 0;
  for (const sub of eligible) {
    const res = await dispatchScheduledSub(sub, now, supabase, requestedScenario);
    if (res.ok) sent += 1;
    else {
      failed += 1;
      if (res.pruned) {
        pruned += 1;
        prunedIds.add(sub.id);
      }
    }
  }
  return { sent, failed, pruned, prunedIds };
}

async function handleScheduledPush(
  supabase: SupabaseClient,
  requestedScenario: PushScenario = 'auto',
): Promise<Response> {
  const { data, error } = await supabase
    .from('push_subscriptions')
    .select('*')
    .eq('is_enabled', true);
  if (error || !data) return jsonRes({ error: error?.message ?? 'QUERY_FAILED' }, 500);
  const now = new Date();
  const rows = data as PushSubscriptionRow[];
  const eligible = rows.filter((sub) => isSubscriptionEligible(sub, now));
  const stats = await dispatchEligibleSubs(eligible, now, supabase, requestedScenario);
  const activeRows = rows.filter((sub) => !stats.prunedIds.has(sub.id));
  const dailyStats = await dispatchDailyChallengeAlerts(supabase, activeRows, now);
  const leagueSent = await dispatchSundayLeagueAlerts(supabase, activeRows, now);
  return jsonRes({
    mode: 'scheduled',
    checked: rows.length,
    eligible: eligible.length,
    sent: stats.sent,
    dailyChallengeEligible: dailyStats.eligible,
    dailyChallengeSent: dailyStats.sent,
    dailyChallengeFailed: dailyStats.failed,
    dailyChallengePruned: dailyStats.pruned,
    leagueSent,
    failed: stats.failed,
    pruned: stats.pruned,
  });
}

async function dispatchByMode(body: RequestPayload, supabase: SupabaseClient): Promise<Response> {
  const isTest = body.mode === 'test' || Boolean(body.endpoint || body.deviceId || body.title);
  if (isTest) return handleTestPush(body, supabase);
  return handleScheduledPush(supabase, body.scenario ?? 'auto');
}

async function routePushRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  try {
    initVapid();
    const url = Deno.env.get('SUPABASE_URL') ?? '';
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabase = createClient(url, key);
    const body = await parseBody(req);
    return await dispatchByMode(body, supabase);
  } catch (err: unknown) {
    return jsonRes({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
}

Deno.serve(routePushRequest);
