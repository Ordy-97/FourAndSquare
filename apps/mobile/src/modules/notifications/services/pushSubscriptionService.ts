import { supabase } from '../../../services/supabaseClient.js';
import { i18n } from '../../../shared/i18n/index.js';
import {
  type PushErrorReason,
  type PushGameSnapshot,
  type PushLocale,
  type PushScenario,
} from '../model/index.js';
import { buildPushMetadataRow, getOrCreatePushDeviceId } from './pushStorage.js';
import {
  arrayBufferToBase64,
  detectPushCapabilities,
  ensurePushServiceWorker,
  urlBase64ToUint8Array,
} from './pushSwClient.js';

export interface SubscribePushResult {
  readonly ok: boolean;
  readonly errorReason?: PushErrorReason;
}

const DEFAULT_SNAPSHOT: PushGameSnapshot = {
  currentLevel: 1,
  winStreak: 0,
  lives: 5,
  isArenaUnlocked: false,
  completedLevelsCount: 0,
};

function getVapidPublicKey(): string | null {
  return import.meta.env.VITE_VAPID_PUBLIC_KEY || null;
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
  if (!reg) return null;
  const existing = await reg.pushManager.getSubscription();
  if (existing) return existing;
  const vapidKey = getVapidPublicKey();
  if (!vapidKey) return null;
  return reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidKey) as unknown as BufferSource,
  });
}

export async function subscribeAndSyncPush(
  snapshot: PushGameSnapshot,
  preferredHour?: number,
): Promise<SubscribePushResult> {
  const caps = detectPushCapabilities();
  if (caps.needsIosInstall) return { ok: false, errorReason: 'ios_install_required' };
  if (!caps.isSupported) return { ok: false, errorReason: 'sw_unavailable' };
  if (!getVapidPublicKey()) return { ok: false, errorReason: 'missing_vapid' };
  if ((await Notification.requestPermission()) !== 'granted') {
    return { ok: false, errorReason: 'permission_denied' };
  }
  let sub: PushSubscription | null = null;
  try {
    sub = await obtainPushSubscription();
  } catch {
    return { ok: false, errorReason: 'subscribe_failed' };
  }
  if (!sub) return { ok: false, errorReason: 'sw_unavailable' };
  try {
    await saveSubscription(sub, snapshot, preferredHour);
    return { ok: true };
  } catch {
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
