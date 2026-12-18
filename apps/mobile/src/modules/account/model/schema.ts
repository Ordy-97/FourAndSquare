import { z } from 'zod';
import { saveTransferPacketSchema } from '../../save-transfer/index.js';
import type { AccountLocalState } from './types.js';

export const accountReminderTriggerSchema = z.enum([
  'chapter1',
  'streak7',
  'leaguePromotion',
  'arenaOpen',
]);

export const accountLocalStateSchema = z.object({
  reminderDismissCount: z.number().int().min(0).default(0),
  dismissedTriggers: z.array(accountReminderTriggerSchema).default([]),
  hasLinkedBefore: z.boolean().default(false),
  lastSyncedAt: z.string().nullable().default(null),
});

export const defaultAccountLocalState: AccountLocalState = {
  reminderDismissCount: 0,
  dismissedTriggers: [],
  hasLinkedBefore: false,
  lastSyncedAt: null,
};

export const cloudSaveSummarySchema = z.object({
  xp: z.number().int().min(0),
  totalStars: z.number().int().min(0),
  levelReached: z.number().int().min(1),
  builtTiers: z.number().int().min(0),
  coins: z.number().int().min(0).default(0),
});

export const cloudSaveRowSchema = z.object({
  player_id: z.string().uuid(),
  version: z.number().int().min(1),
  payload: saveTransferPacketSchema,
  summary: cloudSaveSummarySchema,
  device_id: z.string().min(1),
  updated_at: z.string().min(1),
});
