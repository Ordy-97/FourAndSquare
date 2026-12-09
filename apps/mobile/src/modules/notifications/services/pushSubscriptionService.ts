import { supabase } from '../../../services/supabaseClient.js';
import { i18n } from '../../../shared/i18n/index.js';
import { isNativePlatform } from '../../../shared/platform/index.js';
import {
  type PushErrorReason,
  type PushGameSnapshot,
  type PushLocale,
  type PushScenario,
} from '../model/index.js';
import { getStoredFcmToken } from './fcmPushAdapter.js';
import {
  buildFcmEndpoint,
  removeFcmSubscription,
  subscribeFcmAndSync,
  syncFcmGameState,
} from './fcmPushService.js';
import { buildPushMetadataRow, getOrCreatePushDeviceId } from './pushStorage.js';
import {
  deletePushSubscriptionViaEdge,
  upsertPushSubscriptionViaEdge,
} from './pushSubscriptionApi.js';
import {
  arrayBufferToBase64,
  detectPushCapabilities,
  ensurePushServiceWorker,
} from './pushSwClient.js';
import {
  getVapidPublicKey,
  obtainWebPushSubscription,
  subscribeWebPushAndSave,
} from './webPushSubscribeHelper.js';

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
  await upsertPushSubscriptionViaEdge({
    endpoint: sub.endpoint,
    kind: 'webpush',
    fcm_token: null,
    p256dh,
    auth,
    user_id: userId,
    ...meta,
  });
}

export async function obtainPushSubscription(): Promise<PushSubscription | null> {
  return await obtainWebPushSubscription();
}

export async function subscribeAndSyncPush(
  snapshot: PushGameSnapshot,
  preferredHour?: number,
): Promise<SubscribePushResult> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, errorReason: 'offline' };
  }
  if (isNativePlatform()) {
    return await subscribeFcmAndSync(snapshot, getLocale(), preferredHour);
  }
  const caps = detectPushCapabilities();
  if (caps.needsIosInstall) return { ok: false, errorReason: 'ios_install_required' };
  if (!caps.isSupported) return { ok: false, errorReason: 'sw_unavailable' };
  if (!getVapidPublicKey()) return { ok: false, errorReason: 'missing_vapid' };
  if ((await Notification.requestPermission()) !== 'granted') {
    return { ok: false, errorReason: 'permission_denied' };
  }
  return await subscribeWebPushAndSave(snapshot, saveSubscription, preferredHour);
}

export async function removePushSubscription(): Promise<void> {
  if (isNativePlatform()) {
    await removeFcmSubscription();
    return;
  }
  const reg = await ensurePushServiceWorker();
  if (!reg) return;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    await sub.unsubscribe();
    await deletePushSubscriptionViaEdge(sub.endpoint, getOrCreatePushDeviceId());
  }
}

export async function syncPushGameState(
  snapshot: PushGameSnapshot,
  preferredHour?: number,
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (isNativePlatform()) {
    await syncFcmGameState(snapshot, getLocale(), preferredHour);
    return;
  }
  const caps = detectPushCapabilities();
  if (!caps.isSupported || caps.permission !== 'granted') return;
  const reg = await ensurePushServiceWorker();
  const sub = reg ? await reg.pushManager.getSubscription() : null;
  if (sub) await saveSubscription(sub, snapshot, preferredHour);
}

async function resolveCurrentPushEndpoint(): Promise<string | undefined> {
  if (isNativePlatform()) {
    const token = getStoredFcmToken();
    return token ? buildFcmEndpoint(token) : undefined;
  }
  const reg = await ensurePushServiceWorker();
  const sub = reg ? await reg.pushManager.getSubscription() : null;
  return sub?.endpoint;
}

export async function invokeTargetedTestPush(
  scenario: PushScenario,
  snapshot: PushGameSnapshot,
): Promise<{ readonly sent: number; readonly errorDetail?: string }> {
  const endpoint = await resolveCurrentPushEndpoint();
  const { data, error } = await supabase.functions.invoke<{
    readonly sent?: number;
    readonly errorDetail?: string;
  }>('send-push', {
    body: {
      mode: 'test',
      scenario,
      endpoint,
      deviceId: getOrCreatePushDeviceId(),
      locale: getLocale(),
      gameState: snapshot,
    },
  });
  if (error || !data) return { sent: 0, errorDetail: error?.message };
  return { sent: data.sent ?? 0, errorDetail: data.errorDetail };
}
