import webpush from 'npm:web-push@3.6.7';
import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { sendFcmNotification } from './fcm.ts';
import { pickContextualMessage } from './messages.ts';
import type { PushLocale, PushPayload, PushScenario, PushSubscriptionRow } from './types.ts';

export interface RequestPayload {
  readonly mode?: 'scheduled' | 'test';
  readonly scenario?: PushScenario;
  readonly endpoint?: string;
  readonly deviceId?: string;
  readonly locale?: PushLocale;
  readonly title?: string;
  readonly body?: string;
  readonly url?: string;
  readonly gameState?: {
    readonly currentLevel?: number;
    readonly winStreak?: number;
    readonly lives?: number;
    readonly isArenaUnlocked?: boolean;
  };
}

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

async function sendWebPush(sub: PushSubscriptionRow, payload: PushPayload) {
  if (!sub.p256dh || !sub.auth) {
    return { ok: false, pruned: false, detail: 'MISSING_WEBPUSH_KEYS' };
  }
  const target = { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } };
  try {
    await webpush.sendNotification(target, JSON.stringify(payload));
    return { ok: true, pruned: false };
  } catch (err: unknown) {
    const statusCode = (err as { statusCode?: number })?.statusCode;
    return {
      ok: false,
      pruned: statusCode === 404 || statusCode === 410,
      statusCode,
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function sendOne(
  sub: PushSubscriptionRow,
  payload: PushPayload,
  supabase: SupabaseClient,
) {
  const res =
    sub.kind === 'fcm' && sub.fcm_token
      ? await sendFcmNotification(sub.fcm_token, payload)
      : await sendWebPush(sub, payload);
  if (res.pruned) {
    await supabase.from('push_subscriptions').delete().eq('id', sub.id);
  }
  return res;
}

function resolveLocale(reqLocale: PushLocale | undefined, subLocale: string): PushLocale {
  if (reqLocale) return reqLocale;
  return subLocale === 'en' ? 'en' : 'fr';
}

function buildGameContext(reqBody: RequestPayload, sub: PushSubscriptionRow) {
  const gs = reqBody.gameState ?? {};
  return {
    locale: resolveLocale(reqBody.locale, sub.locale),
    currentLevel: gs.currentLevel ?? sub.current_level,
    winStreak: gs.winStreak ?? sub.win_streak,
    lives: gs.lives ?? sub.lives,
    isArenaUnlocked: gs.isArenaUnlocked ?? sub.is_arena_unlocked,
    daysInactive: 2,
    lastMessageKey: sub.last_message_key,
  };
}

function buildTestPayload(reqBody: RequestPayload, sub: PushSubscriptionRow): PushPayload {
  if (reqBody.title && reqBody.body) {
    return {
      title: reqBody.title,
      body: reqBody.body,
      url: reqBody.url ?? '/#/',
      tag: 'fas-test',
      messageKey: 'custom',
      scenario: 'daily_general',
    };
  }
  return pickContextualMessage(buildGameContext(reqBody, sub), {
    scenario: reqBody.scenario ?? 'auto',
    tag: 'fas-test',
  });
}

export async function handleTestPush(reqBody: RequestPayload, supabase: SupabaseClient) {
  let query = supabase.from('push_subscriptions').select('*');
  if (reqBody.endpoint) query = query.eq('endpoint', reqBody.endpoint);
  else if (reqBody.deviceId) query = query.eq('device_id', reqBody.deviceId);
  else return jsonRes({ mode: 'test', sent: 0, failed: 0, errorDetail: 'MISSING_TARGET' }, 400);

  const { data, error } = await query.limit(1).maybeSingle();
  if (error) return jsonRes({ error: error.message }, 500);
  if (!data) {
    return jsonRes({ mode: 'test', sent: 0, failed: 0, errorDetail: 'SUBSCRIPTION_NOT_FOUND' });
  }
  const sub = data as PushSubscriptionRow;
  const payload = buildTestPayload(reqBody, sub);
  const res = await sendOne(sub, payload, supabase);
  return jsonRes({
    mode: 'test',
    sent: res.ok ? 1 : 0,
    failed: res.ok ? 0 : 1,
    pruned: res.pruned,
    payload,
    statusCode: res.statusCode,
    errorDetail: res.detail,
  });
}
