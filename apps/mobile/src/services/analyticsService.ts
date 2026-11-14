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
  | 'lounge_match_started';

export interface TrackOptions {
  readonly eventName: EventName;
  readonly properties?: Record<string, unknown>;
}

export const SESSION_STORAGE_KEY = 'fas_analytics_session_id';
export const OPT_OUT_KEY = 'analytics_opt_out';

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
  if (typeof sessionStorage === 'undefined') {
    return 'default-session';
  }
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

export function track(options: TrackOptions): void {
  try {
    if (isOptedOut()) return;

    const sessionId = initSession();
    void (async () => {
      try {
        let userId: string | null = null;
        try {
          const { data } = await supabase.auth.getSession();
          userId = data.session?.user.id ?? null;
        } catch {
          userId = null;
        }

        const { error } = await supabase.from('analytics_events').insert({
          session_id: sessionId,
          user_id: userId,
          event_name: options.eventName,
          properties: options.properties ?? {},
        });

        if (error) {
          console.warn('[Analytics] Insert error:', error.message);
        }
      } catch (err: unknown) {
        console.warn('[Analytics] Track async failure:', err);
      }
    })();
  } catch (err: unknown) {
    console.warn('[Analytics] Unexpected track error:', err);
  }
}

export const analyticsService = {
  initSession,
  track,
  optOut,
  optIn,
  isOptedOut,
};
