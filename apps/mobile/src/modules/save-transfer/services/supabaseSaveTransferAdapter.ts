import { supabase } from '../../../services/supabaseClient.js';
import {
  createTransferResponseSchema,
  normalizeTransferCode,
  redeemTransferResponseSchema,
  type SaveTransferFailureReason,
  type SaveTransferPacket,
} from '../model/index.js';
import { SaveTransferError, type SaveTransferPort } from './saveTransferPort.js';

function mapApiCodeToReason(code?: string): SaveTransferFailureReason {
  if (code === 'RATE_LIMITED') return 'rate_limited';
  if (code === 'PAYLOAD_TOO_LARGE') return 'payload_too_large';
  if (code === 'INVALID_OR_EXPIRED_CODE') return 'invalid_or_expired';
  if (code === 'INVALID_PAYLOAD') return 'invalid_format';
  return 'network_error';
}

async function extractInvokeError(err: unknown): Promise<SaveTransferError> {
  if (err && typeof err === 'object' && 'context' in err) {
    const ctx = (err as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try {
        const body = (await ctx.json()) as { error?: string; message?: string };
        return new SaveTransferError(mapApiCodeToReason(body.error), body.message ?? body.error);
      } catch {
        return new SaveTransferError('network_error');
      }
    }
  }
  const msg = err instanceof Error ? err.message : 'NETWORK_ERROR';
  return new SaveTransferError('network_error', msg);
}

async function invokeSaveTransfer(
  body: Record<string, unknown>,
  deviceId: string,
): Promise<unknown> {
  const { data, error } = await supabase.functions.invoke('save-transfer', {
    body,
    headers: { 'x-device-id': deviceId },
  });
  if (error) throw await extractInvokeError(error);
  if (data && typeof data === 'object' && 'error' in data) {
    const errObj = data as { error?: string; message?: string };
    throw new SaveTransferError(mapApiCodeToReason(errObj.error), errObj.message);
  }
  return data;
}

export const supabaseSaveTransferAdapter: SaveTransferPort = {
  async createTransfer(packet: SaveTransferPacket, deviceId: string) {
    const raw = await invokeSaveTransfer({ action: 'create', packet }, deviceId);
    const parsed = createTransferResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new SaveTransferError('network_error', 'Invalid create response');
    }
    return parsed.data;
  },

  async redeemTransfer(code: string, deviceId: string) {
    const normalized = normalizeTransferCode(code);
    const raw = await invokeSaveTransfer({ action: 'redeem', code: normalized }, deviceId);
    const parsed = redeemTransferResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new SaveTransferError('network_error', 'Invalid redeem response');
    }
    return parsed.data;
  },
};
