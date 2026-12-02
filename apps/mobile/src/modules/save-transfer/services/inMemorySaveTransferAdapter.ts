import { SAVE_TRANSFER_CONFIG } from '../config/saveTransferConfig.js';
import {
  isValidTransferCode,
  normalizeTransferCode,
  type SaveTransferPacket,
} from '../model/index.js';
import { SaveTransferError, type SaveTransferPort } from './saveTransferPort.js';

interface StoredRecord {
  readonly packet: SaveTransferPacket;
  readonly expiresAtMs: number;
  consumed: boolean;
}

function randomCode(): string {
  let code = '';
  for (let i = 0; i < SAVE_TRANSFER_CONFIG.codeLength; i += 1) {
    const idx = Math.floor(Math.random() * SAVE_TRANSFER_CONFIG.alphabet.length);
    code += SAVE_TRANSFER_CONFIG.alphabet.charAt(idx);
  }
  return code;
}

export function createInMemorySaveTransferPort(options?: {
  readonly now?: () => number;
}): SaveTransferPort {
  const now = options?.now ?? (() => Date.now());
  const records = new Map<string, StoredRecord>();

  return {
    async createTransfer(packet: SaveTransferPacket) {
      const byteSize = new TextEncoder().encode(JSON.stringify(packet)).byteLength;
      if (byteSize > SAVE_TRANSFER_CONFIG.maxPayloadBytes) {
        throw new SaveTransferError('payload_too_large');
      }
      const code = randomCode();
      const expiresAtMs = now() + SAVE_TRANSFER_CONFIG.ttlHours * 60 * 60 * 1000;
      records.set(code, { packet, expiresAtMs, consumed: false });
      return { code, expiresAt: new Date(expiresAtMs).toISOString() };
    },

    async redeemTransfer(rawCode: string) {
      const code = normalizeTransferCode(rawCode);
      if (!isValidTransferCode(code)) {
        throw new SaveTransferError('invalid_or_expired');
      }
      const entry = records.get(code);
      if (!entry || entry.consumed || now() >= entry.expiresAtMs) {
        throw new SaveTransferError('invalid_or_expired');
      }
      entry.consumed = true;
      return { packet: entry.packet };
    },
  };
}
