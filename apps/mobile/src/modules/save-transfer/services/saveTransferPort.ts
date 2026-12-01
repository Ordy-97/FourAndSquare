import type { SaveTransferFailureReason, SaveTransferPacket } from '../model/index.js';
import { supabaseSaveTransferAdapter } from './supabaseSaveTransferAdapter.js';

export interface CreateTransferResult {
  readonly code: string;
  readonly expiresAt: string;
}

export interface RedeemTransferResult {
  readonly packet: SaveTransferPacket;
}

export interface SaveTransferPort {
  createTransfer(packet: SaveTransferPacket, deviceId: string): Promise<CreateTransferResult>;
  redeemTransfer(code: string, deviceId: string): Promise<RedeemTransferResult>;
}

export class SaveTransferError extends Error {
  readonly reason: SaveTransferFailureReason;

  constructor(reason: SaveTransferFailureReason, message?: string) {
    super(message ?? reason);
    this.reason = reason;
  }
}

let activePort: SaveTransferPort | null = null;

export function resolveSaveTransferPort(): SaveTransferPort {
  const g = globalThis as { readonly __FAS_SAVE_TRANSFER_TEST_PORT__?: SaveTransferPort };
  if (g.__FAS_SAVE_TRANSFER_TEST_PORT__) return g.__FAS_SAVE_TRANSFER_TEST_PORT__;
  return activePort ?? supabaseSaveTransferAdapter;
}

export function setSaveTransferPort(port: SaveTransferPort): void {
  activePort = port;
}

export function resetSaveTransferPort(): void {
  activePort = null;
}
