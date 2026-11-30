import { Howler } from 'howler';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import {
  DEFAULT_SETTINGS,
  settingsSchema,
  type ResolvedThemeMode,
  type SettingsData,
  type ThemeMode,
} from '../model/index.js';

export function resolveThemeMode(mode: ThemeMode): ResolvedThemeMode {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyDOMPreferences(data: SettingsData): void {
  if (typeof document === 'undefined') return;
  const resolved = resolveThemeMode(data.themeMode);
  document.documentElement.dataset.reduceMotion = String(data.reduceMotion);
  document.documentElement.dataset.colorBlind = String(data.colorBlindMode);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}

export function applyAudioAndHaptics(data: SettingsData): void {
  capacitorHapticsPort.setEnabled?.(data.hapticsEnabled);
  if (typeof Howler !== 'undefined') {
    Howler.mute(!data.soundEnabled);
  }
}

export function getInitialSettings(): SettingsData {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw =
      window.localStorage.getItem('CapacitorStorage.fourandsquare:settings:v1') ??
      window.localStorage.getItem('fourandsquare:settings:v1');
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    const candidate =
      typeof parsed === 'object' && parsed !== null && 'data' in parsed
        ? (parsed as { data: unknown }).data
        : parsed;
    const validated = settingsSchema.safeParse(candidate);
    return validated.success ? validated.data : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
