import { supabase } from '../../../services/supabaseClient.js';
import { i18n } from '../../../shared/i18n/index.js';
import {
  type PushErrorReason,
  type PushGameSnapshot,
  type PushLocale,
  type PushScenario,
} from '../model/index.js';
import { buildPushMetadataRow, getOrCreatePushDeviceId } from './pushStorage.js';
import { classifySubscribeError, subscribeWithKeyRecovery } from './pushSubscribeRecovery.js';
import {
  arrayBufferToBase64,
  detectPushCapabilities,
  ensurePushServiceWorker,
  sanitizeVapidKey,
} from './pushSwClient.js';

export interface SubscribePushResult {
  readonly ok: boolean;
  readonly errorReason?: PushErrorReason;
  readonly errorDetail?: string;
}

const DEFAULT_SNAPSHOT: PushGameSnapshot = {
  currentLevel: 1,
  winStreak: 0,
  lives: 5,
  isArenaUnlocked: false,
  completedLevelsCount: 0,
};

function getVapidPublicKey(): string | null {
  const raw = import.meta.env.VITE_VAPID_PUBLIC_KEY;
  if (!raw) return null;
  const cleaned = sanitizeVapidKey(raw);
  return cleaned || null;
}

function getLocale(): PushLocale {
  return i18n.language.startsWith('en') ? 'en' : 'fr';
}

export async function saveSubscription(
  sub: PushSubscription,
  snapshot: PushGameSnapshot = DEFAULT_SNAPSHOT,
  preferredHour?: number,
): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id ?? null;
  const p256dh = arrayBufferToBase64(sub.getKey('p256dh'));
  const auth = arrayBufferToBase64(sub.getKey('auth'));
  const meta = buildPushMetadataRow(snapshot, getLocale(), preferredHour);
  const { error } = await supabase
    .from('push_subscriptions')
    .upsert(
      { endpoint: sub.endpoint, p256dh, auth, user_id: userId, ...meta },
      { onConflict: 'endpoint' },
    );
  if (error) throw error;
}

export async function obtainPushSubscription(): Promise<PushSubscription | null> {
  const reg = await ensurePushServiceWorker();
  if (!reg?.pushManager) return null;
  const vapidKey = getVapidPublicKey();
  if (!vapidKey) {
    return await reg.pushManager.getSubscription();
  }
  return await subscribeWithKeyRecovery(reg, vapidKey);
}

export async function subscribeAndSyncPush(
  snapshot: PushGameSnapshot,
  preferredHour?: number,
): Promise<SubscribePushResult> {
  const caps = detectPushCapabilities();
  if (caps.needsIosInstall) return { ok: false, errorReason: 'ios_install_required' };
  if (!caps.isSupported) return { ok: false, errorReason: 'sw_unavailable' };
  if (!getVapidPublicKey()) return { ok: false, errorReason: 'missing_vapid' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, errorReason: 'offline' };
  }
  if ((await Notification.requestPermission()) !== 'granted') {
    return { ok: false, errorReason: 'permission_denied' };
  }
  let sub: PushSubscription | null = null;
  try {
    sub = await obtainPushSubscription();
  } catch (err: unknown) {
    console.warn('[push] subscribe failed:', err);
    return { ok: false, ...classifySubscribeError(err) };
  }
  if (!sub) return { ok: false, errorReason: 'sw_unavailable' };
  try {
    await saveSubscription(sub, snapshot, preferredHour);
    return { ok: true };
  } catch (err: unknown) {
    console.warn('[push] saveSubscription failed:', err);
    return { ok: false, errorReason: 'save_failed' };
  }
}

export async function removePushSubscription(): Promise<void> {
  const reg = await ensurePushServiceWorker();
  if (!reg) return;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    await sub.unsubscribe();
    await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
  }
}

export async function syncPushGameState(
  snapshot: PushGameSnapshot,
  preferredHour?: number,
): Promise<void> {
  const caps = detectPushCapabilities();
  if (!caps.isSupported || caps.permission !== 'granted') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const reg = await ensurePushServiceWorker();
  const sub = reg ? await reg.pushManager.getSubscription() : null;
  if (sub) await saveSubscription(sub, snapshot, preferredHour);
}

export async function invokeTargetedTestPush(
  scenario: PushScenario,
  snapshot: PushGameSnapshot,
): Promise<{ readonly sent: number; readonly errorDetail?: string }> {
  const reg = await ensurePushServiceWorker();
  const sub = reg ? await reg.pushManager.getSubscription() : null;
  const { data, error } = await supabase.functions.invoke<{
    readonly sent?: number;
    readonly errorDetail?: string;
  }>('send-push', {
    body: {
      mode: 'test',
      scenario,
      endpoint: sub?.endpoint,
      deviceId: getOrCreatePushDeviceId(),
      locale: getLocale(),
      gameState: snapshot,
    },
  });
  if (error || !data) return { sent: 0, errorDetail: error?.message };
  return { sent: data.sent ?? 0, errorDetail: data.errorDetail };
}
