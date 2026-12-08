export type PushLocale = 'fr' | 'en';

export type PushScenario =
  | 'auto'
  | 'streak_at_risk'
  | 'lives_full'
  | 'arena_unlocked'
  | 'level_progress'
  | 'comeback_3d'
  | 'comeback_7d'
  | 'daily_challenge'
  | 'daily_general';

export type PushErrorReason =
  | 'missing_vapid'
  | 'permission_denied'
  | 'sw_unavailable'
  | 'ios_install_required'
  | 'offline'
  | 'subscribe_failed'
  | 'save_failed';

export interface PushPromptState {
  readonly dismissedPermanently: boolean;
  readonly dismissCount: number;
  readonly lastPromptedAt: number | null;
  readonly accepted: boolean;
  readonly preferredHour: number;
}

export interface PushGameSnapshot {
  readonly currentLevel: number;
  readonly winStreak: number;
  readonly lives: number;
  readonly isArenaUnlocked: boolean;
  readonly completedLevelsCount: number;
}

export const DEFAULT_REMINDER_HOUR = 17;
export const REMINDER_HOUR_OPTIONS = [9, 12, 17, 19, 21] as const;
export const PUSH_PROMPT_COOLDOWN_MS = 72 * 60 * 60 * 1000;
export const PUSH_PROMPT_MAX_DISMISSALS = 2;
