import { getOrCreateDeviceId } from '../shared/device/index.js';
import { checkIsStandalone } from '../shared/pwa/index.js';
import { captureAcquisitionSource } from './acquisitionSource.js';
import {
  OPT_OUT_KEY,
  SESSION_STORAGE_KEY,
  buildEnrichedProperties,
  hasTrackedStandaloneInstall,
  initSession,
  isOptedOut,
  markStandaloneInstallTracked,
  optIn,
  optOut,
} from './analyticsContext.js';
import { supabase } from './supabaseClient.js';

export { initSession, isOptedOut, optIn, optOut, OPT_OUT_KEY, SESSION_STORAGE_KEY };

export type EventName =
  | 'level_started'
  | 'level_completed'
  | 'level_failed'
  | 'level_replayed'
  | 'arena_unlocked'
  | 'arena_match_started'
  | 'friend_invite_sent'
  | 'pwa_install_prompted'
  | 'pwa_installed'
  | 'screen_viewed'
  | 'modal_opened'
  | 'lounge_match_started'
  | 'feedback_prompted'
  | 'feedback_submitted'
  | 'feedback_dismissed'
  | 'save_transfer_created'
  | 'save_transfer_redeemed'
  | 'save_transfer_failed';

export interface TrackOptions {
  readonly eventName: EventName;
  readonly properties?: Record<string, unknown>;
}

interface AnalyticsRow {
  readonly session_id: string;
  readonly device_id: string;
  readonly user_id: string | null;
  readonly event_name: EventName;
  readonly properties: Record<string, unknown>;
}

const DEDUP_MS = 600;
const BATCH_DELAY_MS = 25;
let pendingQueue: AnalyticsRow[] = [];
let flushTimeout: ReturnType<typeof setTimeout> | null = null;
const recentEvents = new Map<string, number>();

function isDuplicate(key: string, now: number): boolean {
  const last = recentEvents.get(key);
  if (last && now - last < DEDUP_MS) return true;
  recentEvents.set(key, now);
  if (recentEvents.size > 50) {
    for (const [k, ts] of recentEvents.entries()) {
      if (now - ts > DEDUP_MS) recentEvents.delete(k);
    }
  }
  return false;
}

async function getAuthUserId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user.id ?? null;
  } catch {
    return null;
  }
}

export async function flush(): Promise<void> {
  if (flushTimeout) {
    clearTimeout(flushTimeout);
    flushTimeout = null;
  }
  if (pendingQueue.length === 0) return;
  const batch = pendingQueue;
  pendingQueue = [];
  try {
    const first = batch[0];
    if (!first) return;
    const payload = batch.length === 1 ? first : batch;
    const { error } = await supabase.from('analytics_events').insert(payload);
    if (error) console.warn('[Analytics] Insert error:', error.message);
  } catch (err: unknown) {
    console.warn('[Analytics] Track async failure:', err);
  }
}

export function resetAnalyticsQueueForTest(): void {
  pendingQueue = [];
  if (flushTimeout) {
    clearTimeout(flushTimeout);
    flushTimeout = null;
  }
  recentEvents.clear();
}

export function track(options: TrackOptions): void {
  try {
    if (isOptedOut()) return;
    const dedupKey = `${options.eventName}:${JSON.stringify(options.properties ?? {})}`;
    if (isDuplicate(dedupKey, Date.now())) return;
    const sessionId = initSession();
    const deviceId = getOrCreateDeviceId();
    const enrichedProperties = buildEnrichedProperties(options.properties);
    void (async () => {
      const userId = await getAuthUserId();
      pendingQueue.push({
        session_id: sessionId,
        device_id: deviceId,
        user_id: userId,
        event_name: options.eventName,
        properties: enrichedProperties,
      });
      if (!flushTimeout) flushTimeout = setTimeout(() => void flush(), BATCH_DELAY_MS);
    })();
  } catch (err: unknown) {
    console.warn('[Analytics] Unexpected track error:', err);
  }
}

export function detectAndTrackStandaloneInstall(): boolean {
  if (isOptedOut()) return false;
  if (!checkIsStandalone() || hasTrackedStandaloneInstall()) return false;
  markStandaloneInstallTracked();
  track({ eventName: 'pwa_installed', properties: { source: 'detected' } });
  return true;
}

export function bootstrapAnalytics(): void {
  if (isOptedOut()) return;
  captureAcquisitionSource();
  detectAndTrackStandaloneInstall();
}

export const analyticsService = {
  initSession,
  track,
  flush,
  optOut,
  optIn,
  isOptedOut,
  detectAndTrackStandaloneInstall,
  bootstrapAnalytics,
  resetAnalyticsQueueForTest,
};
