import { z } from 'zod';
import type { SettingsData } from './types.js';

export const settingsSchema = z.object({
  soundEnabled: z.boolean(),
  hapticsEnabled: z.boolean(),
});

export const DEFAULT_SETTINGS: SettingsData = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export const SETTINGS_STORAGE_KEY = 'fourandsquare:settings:v1';
export const SETTINGS_STORAGE_VERSION = 1;
