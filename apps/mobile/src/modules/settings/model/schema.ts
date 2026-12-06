import { z } from 'zod';
import type { SettingsData } from './types.js';

export const settingsSchema = z.object({
  soundEnabled: z.boolean().default(true),
  hapticsEnabled: z.boolean().default(true),
  language: z.enum(['fr', 'en']).default('fr'),
  colorBlindMode: z.boolean().default(false),
  reduceMotion: z.boolean().default(false),
  themeMode: z.enum(['system', 'light', 'dark']).default('system'),
  coachEnabled: z.boolean().default(true),
});

export const DEFAULT_SETTINGS: SettingsData = {
  soundEnabled: true,
  hapticsEnabled: true,
  language: 'fr',
  colorBlindMode: false,
  reduceMotion: false,
  themeMode: 'system',
  coachEnabled: true,
};

export const SETTINGS_STORAGE_KEY = 'fourandsquare:settings:v1';
export const SETTINGS_STORAGE_VERSION = 1;
