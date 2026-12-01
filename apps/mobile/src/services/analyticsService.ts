import { supabase } from './supabaseClient.js';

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
  readonly user_id: string | null;
  readonly event_name: EventName;
  readonly properties: Record<string, unknown>;
}

export const SESSION_STORAGE_KEY = 'fas_analytics_session_id';
export const OPT_OUT_KEY = 'analytics_opt_out';
const DEDUP_MS = 600;
const BATCH_DELAY_MS = 25;

let pendingQueue: AnalyticsRow[] = [];
let flushTimeout: ReturnType<typeof setTimeout> | null = null;
const recentEvents = new Map<string, number>();

export function isOptedOut(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(OPT_OUT_KEY) === '1';
}

export function optOut(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(OPT_OUT_KEY, '1');
  }
}

export function optIn(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(OPT_OUT_KEY);
  }
}

export function initSession(): string {
  if (typeof sessionStorage === 'undefined') return 'default-session';
  let sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionId) {
    sessionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `fas-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }
  return sessionId;
}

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
    if (error) {
      console.warn('[Analytics] Insert error:', error.message);
    }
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
    const now = Date.now();
    const dedupKey = `${options.eventName}:${JSON.stringify(options.properties ?? {})}`;
    if (isDuplicate(dedupKey, now)) return;

    const sessionId = initSession();
    void (async () => {
      const userId = await getAuthUserId();
      pendingQueue.push({
        session_id: sessionId,
        user_id: userId,
        event_name: options.eventName,
        properties: options.properties ?? {},
      });
      if (!flushTimeout) {
        flushTimeout = setTimeout(() => {
          void flush();
        }, BATCH_DELAY_MS);
      }
    })();
  } catch (err: unknown) {
    console.warn('[Analytics] Unexpected track error:', err);
  }
}

export const analyticsService = {
  initSession,
  track,
  flush,
  optOut,
  optIn,
  isOptedOut,
  resetAnalyticsQueueForTest,
};
