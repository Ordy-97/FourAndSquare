import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import {
  SaveTransferApiError,
  corsHeaders,
  errorResponse,
  jsonResponse,
  parseRequestBody,
} from './http.ts';
import {
  handleCreateTransfer,
  handleRedeemTransfer,
  type SaveTransferRepo,
  type TransferAction,
} from './logic.ts';

function getAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !serviceKey) throw new SaveTransferApiError('SERVER_CONFIG_ERROR', 500);
  return createClient(url, serviceKey);
}

async function redeemByHashQuery(supabase: SupabaseClient, codeHash: string, nowIso: string) {
  const { data, error } = await supabase
    .from('save_transfers')
    .update({ consumed_at: nowIso })
    .eq('code_hash', codeHash)
    .is('consumed_at', null)
    .gt('expires_at', nowIso)
    .select('payload')
    .maybeSingle();
  if (error) throw new SaveTransferApiError('DB_ERROR', 500, error.message);
  return data ? { payload: data.payload as Record<string, unknown> } : null;
}

function createSupabaseRepo(supabase: SupabaseClient): SaveTransferRepo {
  return {
    async countRecentAttempts(deviceHash: string, action: TransferAction, sinceIso: string) {
      const { count, error } = await supabase
        .from('save_transfer_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('device_hash', deviceHash)
        .eq('action', action)
        .gte('created_at', sinceIso);
      if (error) throw new SaveTransferApiError('DB_ERROR', 500, error.message);
      return count ?? 0;
    },
    async recordAttempt(deviceHash: string, action: TransferAction, nowIso: string) {
      await supabase
        .from('save_transfer_attempts')
        .insert({ device_hash: deviceHash, action, created_at: nowIso });
    },
    async insertTransfer(row) {
      const { error } = await supabase.from('save_transfers').insert({
        code_hash: row.codeHash,
        device_hash: row.deviceHash,
        payload: row.payload,
        payload_size: row.payloadSize,
        expires_at: row.expiresAt,
      });
      if (!error) return true;
      if (error.code === '23505') return false;
      throw new SaveTransferApiError('DB_ERROR', 500, error.message);
    },
    redeemTransferByHash: (codeHash, nowIso) => redeemByHashQuery(supabase, codeHash, nowIso),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return errorResponse(new SaveTransferApiError('METHOD_NOT_ALLOWED', 405));
  }
  try {
    const body = await parseRequestBody(req);
    const deviceId = req.headers.get('x-device-id') ?? 'anonymous';
    const repo = createSupabaseRepo(getAdminClient());
    if (body.action === 'create') {
      return jsonResponse(await handleCreateTransfer(repo, body, deviceId));
    }
    if (body.action === 'redeem') {
      return jsonResponse(await handleRedeemTransfer(repo, body, deviceId));
    }
    throw new SaveTransferApiError('UNKNOWN_ACTION', 400);
  } catch (err: unknown) {
    return errorResponse(err);
  }
});
