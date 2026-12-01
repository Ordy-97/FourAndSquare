import { createCapacitorStorage, type StoragePort } from '../../../shared/storage/index.js';
import { SAVE_TRANSFER_CONFIG, TRANSFERABLE_STORAGE_KEYS } from '../config/saveTransferConfig.js';
import { saveEnvelopeSchema, type SaveEnvelope, type SaveTransferPacket } from '../model/index.js';

function parseStoredEnvelope(raw: string | null): SaveEnvelope | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    const validated = saveEnvelopeSchema.safeParse(parsed);
    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
}

export async function buildSaveTransferPacket(
  storagePort: StoragePort = createCapacitorStorage(),
  nowIso: string = new Date().toISOString(),
): Promise<SaveTransferPacket> {
  const entries: Record<string, SaveEnvelope> = {};

  for (const key of TRANSFERABLE_STORAGE_KEYS) {
    const raw = await storagePort.getItem(key);
    const envelope = parseStoredEnvelope(raw);
    if (envelope) {
      entries[key] = envelope;
    }
  }

  return {
    formatVersion: SAVE_TRANSFER_CONFIG.formatVersion,
    createdAt: nowIso,
    appVersion: SAVE_TRANSFER_CONFIG.appVersion,
    entries,
  };
}
