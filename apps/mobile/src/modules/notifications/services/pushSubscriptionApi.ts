import { supabase } from '../../../services/supabaseClient.js';

export interface PushSubscriptionUpsertPayload {
  readonly endpoint: string;
  readonly kind: 'webpush' | 'fcm';
  readonly fcm_token: string | null;
  readonly p256dh: string | null;
  readonly auth: string | null;
  readonly user_id: string | null;
  readonly device_id: string;
  readonly locale: 'fr' | 'en';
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

export async function upsertPushSubscriptionViaEdge(
  subscription: PushSubscriptionUpsertPayload,
): Promise<void> {
  const { error } = await supabase.functions.invoke('push-subscribe', {
    body: { action: 'upsert', subscription },
  });
  if (error) throw error;
}

export async function deletePushSubscriptionViaEdge(
  endpoint: string,
  deviceId: string,
): Promise<void> {
  const { error } = await supabase.functions.invoke('push-subscribe', {
    body: { action: 'delete', endpoint, deviceId },
  });
  if (error) throw error;
}
