import { z } from 'zod';
import { SAVE_TRANSFER_CONFIG } from '../config/saveTransferConfig.js';

export const saveEnvelopeSchema = z.object({
  version: z.number().int().positive(),
  data: z.unknown(),
});

export const saveTransferPacketSchema = z.object({
  formatVersion: z.literal(SAVE_TRANSFER_CONFIG.formatVersion),
  createdAt: z.string().min(1),
  appVersion: z.string().min(1),
  entries: z.record(z.string(), saveEnvelopeSchema),
});

export const createTransferResponseSchema = z.object({
  code: z.string().min(1),
  expiresAt: z.string().min(1),
});

export const redeemTransferResponseSchema = z.object({
  packet: saveTransferPacketSchema,
});
