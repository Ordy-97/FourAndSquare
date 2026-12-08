import { supabase } from '../../../services/supabaseClient.js';
import type { PushGameSnapshot, PushLocale } from '../model/index.js';
import {
  getStoredFcmToken,
  requestFcmPermissionAndRegister,
  unregisterFcm,
} from './fcmPushAdapter.js';
import { buildPushMetadataRow } from './pushStorage.js';
import type { SubscribePushResult } from './pushSubscriptionService.js';

export function buildFcmEndpoint(token: string): string {
  return `fcm://${token}`;
}

export async function saveFcmSubscription(
  token: string,
  snapshot: PushGameSnapshot,
  locale: PushLocale,
  preferredHour?: number,
): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id ?? null;
  const meta = buildPushMetadataRow(snapshot, locale, preferredHour);
  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      endpoint: buildFcmEndpoint(token),
      kind: 'fcm',
      fcm_token: token,
      p256dh: null,
      auth: null,
      user_id: userId,
      ...meta,
    },
    { onConflict: 'endpoint' },
  );
  if (error) throw error;
}

export async function subscribeFcmAndSync(
  snapshot: PushGameSnapshot,
  locale: PushLocale,
  preferredHour?: number,
): Promise<SubscribePushResult> {
  const { granted, token } = await requestFcmPermissionAndRegister();
  if (!granted) return { ok: false, errorReason: 'permission_denied' };
  if (!token) return { ok: false, errorReason: 'sw_unavailable' };
  try {
    await saveFcmSubscription(token, snapshot, locale, preferredHour);
    return { ok: true };
  } catch (err: unknown) {
    console.warn('[push] saveFcmSubscription failed:', err);
    return { ok: false, errorReason: 'save_failed' };
  }
}

export async function removeFcmSubscription(): Promise<void> {
  const token = getStoredFcmToken();
  await unregisterFcm();
  if (token) {
    await supabase.from('push_subscriptions').delete().eq('endpoint', buildFcmEndpoint(token));
  }
}

export async function syncFcmGameState(
  snapshot: PushGameSnapshot,
  locale: PushLocale,
  preferredHour?: number,
): Promise<void> {
  const token = getStoredFcmToken();
  if (!token) return;
  await saveFcmSubscription(token, snapshot, locale, preferredHour);
}
