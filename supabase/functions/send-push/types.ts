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

export interface PushPayload {
  readonly title: string;
  readonly body: string;
  readonly url: string;
  readonly tag: string;
  readonly messageKey: string;
  readonly scenario: Exclude<PushScenario, 'auto'>;
}

export interface PushGameContext {
  readonly locale: PushLocale;
  readonly currentLevel: number;
  readonly winStreak: number;
  readonly lives: number;
  readonly isArenaUnlocked: boolean;
  readonly daysInactive: number;
  readonly lastMessageKey?: string | null;
}

export interface PushSubscriptionRow {
  readonly id: string;
  readonly device_id?: string | null;
  readonly user_id?: string | null;
  readonly kind?: 'webpush' | 'fcm' | null;
  readonly fcm_token?: string | null;
  readonly endpoint: string;
  readonly p256dh: string | null;
  readonly auth: string | null;
  readonly locale: string;
  readonly timezone: string;
  readonly utc_offset_minutes: number;
  readonly preferred_hour: number;
  readonly is_enabled: boolean;
  readonly last_played_at: string;
  readonly last_notified_at: string | null;
  readonly last_message_key: string | null;
  readonly last_daily_notified_date?: string | null;
  readonly last_daily_message_key?: string | null;
  readonly current_level: number;
  readonly win_streak: number;
  readonly lives: number;
  readonly is_arena_unlocked: boolean;
}
