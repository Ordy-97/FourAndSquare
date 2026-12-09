import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import {
  PushSubscribeApiError,
  corsHeaders,
  errorResponse,
  jsonResponse,
  parseRequestBody,
} from './http.ts';
import { routePushSubscribeAction, type PushSubscribeRepo } from './logic.ts';
import type { PushSubscriptionRecord } from './validation.ts';

function getAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !serviceKey) throw new PushSubscribeApiError('SERVER_CONFIG_ERROR', 500);
  return createClient(url, serviceKey);
}

function createSupabaseRepo(supabase: SupabaseClient): PushSubscribeRepo {
  return {
    async deleteOtherEndpointsForDevice(
      deviceId: string,
      keepEndpoint: string,
      fcmToken: string | null,
    ) {
      const { error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('device_id', deviceId)
        .neq('endpoint', keepEndpoint);
      if (error) throw new PushSubscribeApiError('DB_ERROR', 500, error.message);

      if (fcmToken) {
        const { error: tokenErr } = await supabase
          .from('push_subscriptions')
          .delete()
          .eq('fcm_token', fcmToken)
          .neq('endpoint', keepEndpoint);
        if (tokenErr) throw new PushSubscribeApiError('DB_ERROR', 500, tokenErr.message);
      }
    },
    async upsertSubscription(record: PushSubscriptionRecord) {
      const { error } = await supabase
        .from('push_subscriptions')
        .upsert(record, { onConflict: 'endpoint' });
      if (error) throw new PushSubscribeApiError('DB_ERROR', 500, error.message);
    },
    async deleteSubscription(endpoint: string, deviceId: string) {
      const { data, error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('endpoint', endpoint)
        .eq('device_id', deviceId)
        .select('id');
      if (error) throw new PushSubscribeApiError('DB_ERROR', 500, error.message);
      return Array.isArray(data) ? data.length : 0;
    },
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return errorResponse(new PushSubscribeApiError('METHOD_NOT_ALLOWED', 405));
  }
  try {
    const body = await parseRequestBody(req);
    const repo = createSupabaseRepo(getAdminClient());
    return jsonResponse(await routePushSubscribeAction(repo, body));
  } catch (err: unknown) {
    return errorResponse(err);
  }
});
