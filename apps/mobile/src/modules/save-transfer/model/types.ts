import type { z } from 'zod';
import type { saveEnvelopeSchema, saveTransferPacketSchema } from './schema.js';

export type SaveEnvelope = z.infer<typeof saveEnvelopeSchema>;
export type SaveTransferPacket = z.infer<typeof saveTransferPacketSchema>;

export interface SaveSummary {
  readonly levelReached: number;
  readonly totalStars: number;
  readonly coins: number;
}

export interface PendingMergeChoice {
  readonly code: string;
  readonly packet: SaveTransferPacket;
  readonly localSummary: SaveSummary;
  readonly browserSummary: SaveSummary;
}

export interface RestoreResult {
  readonly restoredKeys: readonly string[];
  readonly skippedKeys: readonly string[];
}

export type SaveTransferFailureReason =
  'invalid_format' | 'invalid_or_expired' | 'rate_limited' | 'payload_too_large' | 'network_error';
