import {
  DEFAULT_PUSH_PROMPT_STATE,
  DEFAULT_REMINDER_HOUR,
  PUSH_DEVICE_ID_KEY,
  PUSH_PROMPT_COOLDOWN_MS,
  PUSH_PROMPT_MAX_DISMISSALS,
  PUSH_PROMPT_STORAGE_KEY,
  pushPromptStateSchema,
  type PushGameSnapshot,
  type PushLocale,
  type PushPromptState,
} from '../model/index.js';

export const PUSH_PREFS_EVENT = 'fas:push-prefs-changed';

export interface PushPromptEligibilityInput {
  readonly isSupported: boolean;
  readonly isSubscribed: boolean;
  readonly permission: NotificationPermission | 'default';
  readonly needsIosInstall: boolean;
  readonly firstLaunchDone: boolean;
  readonly isPlayScreen: boolean;
  readonly isStandalone: boolean;
  readonly completedLevelsCount: number;
  readonly promptState: PushPromptState;
  readonly nowMs: number;
}

export function loadPushPromptState(): PushPromptState {
  if (typeof window === 'undefined') return DEFAULT_PUSH_PROMPT_STATE;
  try {
    const raw = window.localStorage.getItem(PUSH_PROMPT_STORAGE_KEY);
    if (!raw) return DEFAULT_PUSH_PROMPT_STATE;
    const parsed = pushPromptStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_PUSH_PROMPT_STATE;
  } catch {
    return DEFAULT_PUSH_PROMPT_STATE;
  }
}

export function savePushPromptState(state: PushPromptState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PUSH_PROMPT_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(PUSH_PREFS_EVENT));
  } catch {
    // Ignore storage write errors in private browsing
  }
}

export function resetPushPromptState(): PushPromptState {
  const prev = loadPushPromptState();
  const next: PushPromptState = { ...DEFAULT_PUSH_PROMPT_STATE, preferredHour: prev.preferredHour };
  savePushPromptState(next);
  return next;
}

export function getOrCreatePushDeviceId(): string {
  if (typeof window === 'undefined') return 'device-ssr';
  try {
    const existing = window.localStorage.getItem(PUSH_DEVICE_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    window.localStorage.setItem(PUSH_DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return `dev-${Date.now()}`;
  }
}

export function buildPushMetadataRow(
  snapshot: PushGameSnapshot,
  locale: PushLocale,
  preferredHour?: number,
) {
  let timezone = 'Europe/Paris';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
  } catch {
    timezone = 'Europe/Paris';
  }
  const hour = preferredHour ?? loadPushPromptState().preferredHour ?? DEFAULT_REMINDER_HOUR;
  return {
    device_id: getOrCreatePushDeviceId(),
    locale,
    timezone,
    utc_offset_minutes: -new Date().getTimezoneOffset(),
    preferred_hour: hour,
    is_enabled: true,
    last_played_at: new Date().toISOString(),
    current_level: snapshot.currentLevel,
    win_streak: snapshot.winStreak,
    lives: snapshot.lives,
    is_arena_unlocked: snapshot.isArenaUnlocked,
    updated_at: new Date().toISOString(),
  };
}

function isCapableToPrompt(p: PushPromptEligibilityInput): boolean {
  return p.isSupported && !p.isSubscribed && !p.needsIosInstall && p.permission === 'default';
}

function hasPromptCooldownElapsed(s: PushPromptState, nowMs: number): boolean {
  if (s.accepted || s.dismissedPermanently || s.dismissCount >= PUSH_PROMPT_MAX_DISMISSALS) {
    return false;
  }
  return s.lastPromptedAt === null || nowMs - s.lastPromptedAt >= PUSH_PROMPT_COOLDOWN_MS;
}

export function shouldShowPushPrompt(p: PushPromptEligibilityInput): boolean {
  if (!isCapableToPrompt(p) || !p.firstLaunchDone || p.isPlayScreen) return false;
  if (!hasPromptCooldownElapsed(p.promptState, p.nowMs)) return false;
  return p.isStandalone || p.completedLevelsCount >= 1;
}
