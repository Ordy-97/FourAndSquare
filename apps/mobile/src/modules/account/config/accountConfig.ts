export const ACCOUNT_STORAGE_KEY = 'fourandsquare:account:v1' as const;
export const ACCOUNT_SCHEMA_VERSION = 1 as const;

export const CLOUD_SAVE_VERSION = 1 as const;
export const CLOUD_SAVE_DEBOUNCE_MS = 30_000;
export const CLOUD_SAVE_MIN_INTERVAL_MS = 120_000;
export const CLOUD_SAVE_MAX_PAYLOAD_BYTES = 262_144;

export const ACCOUNT_RETRY_DELAYS_MS = [2_000, 5_000, 15_000, 30_000, 60_000] as const;
export const ACCOUNT_REMINDER_MAX_DISMISSALS = 3;
export const AUTH_CALLBACK_PATH = '/auth/callback' as const;
export const APP_LINK_ORIGIN = 'https://fourandsquare.fr' as const;
export const SHIELD_CLOSE_ANIMATION_MS = 700;

export const ACCOUNT_ANONYMOUS_ENABLED = false as const;

export const TODO_SPEC_ANON_CAPTCHA_PROVIDER =
  'TODO(spec): anonymous sign-ins and hCaptcha disabled in Supabase; using Google OAuth only' as const;
