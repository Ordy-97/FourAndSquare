import { z } from 'zod';
import { DEVICE_ID_STORAGE_KEY } from '../../../shared/device/index.js';
import { DEFAULT_REMINDER_HOUR, type PushPromptState } from './types.js';

export const PUSH_PROMPT_STORAGE_KEY = 'fas_push_prompt_v1';
export const PUSH_DEVICE_ID_KEY = DEVICE_ID_STORAGE_KEY;

export const pushPromptStateSchema = z.object({
  dismissedPermanently: z.boolean().default(false),
  dismissCount: z.number().int().min(0).default(0),
  lastPromptedAt: z.number().nullable().default(null),
  accepted: z.boolean().default(false),
  preferredHour: z.number().int().min(0).max(23).default(DEFAULT_REMINDER_HOUR),
});

export const DEFAULT_PUSH_PROMPT_STATE: PushPromptState = {
  dismissedPermanently: false,
  dismissCount: 0,
  lastPromptedAt: null,
  accepted: false,
  preferredHour: DEFAULT_REMINDER_HOUR,
};
