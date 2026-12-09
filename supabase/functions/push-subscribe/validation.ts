import { PushSubscribeApiError } from './http.ts';

export type PushKind = 'webpush' | 'fcm';
export type PushLocale = 'fr' | 'en';

export interface PushSubscriptionRecord {
  readonly endpoint: string;
  readonly kind: PushKind;
  readonly fcm_token: string | null;
  readonly p256dh: string | null;
  readonly auth: string | null;
  readonly user_id: string | null;
  readonly device_id: string;
  readonly locale: PushLocale;
  readonly timezone: string;
  readonly utc_offset_minutes: number;
  readonly preferred_hour: number;
  readonly is_enabled: boolean;
  readonly last_played_at: string;
  readonly current_level: number;
  readonly win_streak: number;
  readonly lives: number;
  readonly is_arena_unlocked: boolean;
  readonly updated_at: string;
}

export function isRecordObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function requireString(value: unknown, field: string, maxLen = 2048): string {
  if (typeof value !== 'string') {
    throw new PushSubscribeApiError(`INVALID_${field.toUpperCase()}`, 400);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) {
    throw new PushSubscribeApiError(`INVALID_${field.toUpperCase()}`, 400);
  }
  return trimmed;
}

function optionalString(value: unknown, maxLen = 256): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) return null;
  return trimmed;
}

function readIntOrDefault(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) ? value : fallback;
}

function readBoolOrDefault(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function resolveTransportFields(raw: Record<string, unknown>) {
  const rawKind = raw.kind ?? 'webpush';
  if (rawKind !== 'webpush' && rawKind !== 'fcm') {
    throw new PushSubscribeApiError('INVALID_KIND', 400);
  }
  const endpoint = requireString(raw.endpoint, 'endpoint', 2048);
  if (rawKind === 'fcm') {
    const token = requireString(raw.fcm_token, 'fcm_token', 1024);
    if (endpoint !== `fcm://${token}`) {
      throw new PushSubscribeApiError('INVALID_FCM_ENDPOINT', 400);
    }
    return { kind: 'fcm' as const, endpoint, fcm_token: token, p256dh: null, auth: null };
  }
  if (!endpoint.startsWith('https://')) {
    throw new PushSubscribeApiError('INVALID_ENDPOINT', 400);
  }
  return {
    kind: 'webpush' as const,
    endpoint,
    fcm_token: null,
    p256dh: requireString(raw.p256dh, 'p256dh', 512),
    auth: requireString(raw.auth, 'auth', 512),
  };
}

function resolveMetaFields(raw: Record<string, unknown>, nowIso: string) {
  const locale = raw.locale === 'en' ? 'en' : 'fr';
  const preferredHour = readIntOrDefault(raw.preferred_hour, 17);
  if (preferredHour < 0 || preferredHour > 23) {
    throw new PushSubscribeApiError('INVALID_PREFERRED_HOUR', 400);
  }
  return {
    user_id: optionalString(raw.user_id, 128),
    device_id: requireString(raw.device_id, 'device_id', 128),
    locale: locale as PushLocale,
    timezone: optionalString(raw.timezone, 128) ?? 'Europe/Paris',
    utc_offset_minutes: readIntOrDefault(raw.utc_offset_minutes, 60),
    preferred_hour: preferredHour,
    is_enabled: readBoolOrDefault(raw.is_enabled, true),
    last_played_at: optionalString(raw.last_played_at, 64) ?? nowIso,
    current_level: Math.max(1, readIntOrDefault(raw.current_level, 1)),
    win_streak: Math.max(0, readIntOrDefault(raw.win_streak, 0)),
    lives: Math.max(0, readIntOrDefault(raw.lives, 5)),
    is_arena_unlocked: readBoolOrDefault(raw.is_arena_unlocked, false),
    updated_at: nowIso,
  };
}

export function validateUpsertPayload(raw: unknown, nowIso: string): PushSubscriptionRecord {
  if (!isRecordObject(raw)) {
    throw new PushSubscribeApiError('INVALID_SUBSCRIPTION', 400);
  }
  return {
    ...resolveTransportFields(raw),
    ...resolveMetaFields(raw, nowIso),
  };
}
