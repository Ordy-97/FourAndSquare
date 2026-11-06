import { create } from 'zustand';
import i18next from 'i18next';
import { Howler } from 'howler';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import {
  DEFAULT_SETTINGS,
  settingsSchema,
  type SettingsData,
  type SettingsState,
  type SupportedLanguage,
} from '../model/index.js';
import { getSettingsStorage } from './settingsStorage.js';

interface SettingsStoreContext {
  readonly set: (partial: Partial<SettingsState>) => void;
  readonly get: () => SettingsState;
}

function applyDOMPreferences(data: SettingsData): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.reduceMotion = String(data.reduceMotion);
    document.documentElement.dataset.colorBlind = String(data.colorBlindMode);
  }
}

function applyAudioAndHaptics(data: SettingsData): void {
  capacitorHapticsPort.setEnabled?.(data.hapticsEnabled);
  if (typeof Howler !== 'undefined') {
    Howler.mute(!data.soundEnabled);
  }
}

function getInitialSettings(): SettingsData {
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

async function persistSettings(data: SettingsData): Promise<void> {
  await getSettingsStorage().save(data);
}

function extractData(state: SettingsState): SettingsData {
  return {
    soundEnabled: state.soundEnabled,
    hapticsEnabled: state.hapticsEnabled,
    language: state.language,
    colorBlindMode: state.colorBlindMode,
    reduceMotion: state.reduceMotion,
  };
}

function safeChangeLanguage(language: string): void {
  if (i18next.isInitialized && i18next.language !== language) {
    void i18next.changeLanguage(language);
  }
}

async function updateSetting<K extends keyof SettingsData>(
  ctx: SettingsStoreContext,
  key: K,
  val: SettingsData[K],
): Promise<void> {
  ctx.set({ [key]: val } as Partial<SettingsState>);
  const current = extractData(ctx.get());
  current[key] = val;
  applyDOMPreferences(current);
  applyAudioAndHaptics(current);
  await persistSettings(current);
}

function createSettingsActions(ctx: SettingsStoreContext) {
  return {
    load: async (): Promise<void> => {
      const data = await getSettingsStorage().load();
      ctx.set({
        soundEnabled: data.soundEnabled,
        hapticsEnabled: data.hapticsEnabled,
        language: data.language,
        colorBlindMode: data.colorBlindMode,
        reduceMotion: data.reduceMotion,
        isLoaded: true,
      });
      applyDOMPreferences(data);
      applyAudioAndHaptics(data);
      if (data.language) safeChangeLanguage(data.language);
    },
    setSoundEnabled: (enabled: boolean) => updateSetting(ctx, 'soundEnabled', enabled),
    setHapticsEnabled: (enabled: boolean) => updateSetting(ctx, 'hapticsEnabled', enabled),
    setLanguage: async (language: SupportedLanguage) => {
      await updateSetting(ctx, 'language', language);
      safeChangeLanguage(language);
    },
    setColorBlindMode: (enabled: boolean) => updateSetting(ctx, 'colorBlindMode', enabled),
    setReduceMotion: (enabled: boolean) => updateSetting(ctx, 'reduceMotion', enabled),
    toggleSound: () => updateSetting(ctx, 'soundEnabled', !ctx.get().soundEnabled),
    toggleHaptics: () => updateSetting(ctx, 'hapticsEnabled', !ctx.get().hapticsEnabled),
    toggleColorBlindMode: () => updateSetting(ctx, 'colorBlindMode', !ctx.get().colorBlindMode),
    toggleReduceMotion: () => updateSetting(ctx, 'reduceMotion', !ctx.get().reduceMotion),
  };
}

const initialSettings = getInitialSettings();
applyDOMPreferences(initialSettings);
applyAudioAndHaptics(initialSettings);

export const useSettingsStore = create<SettingsState>((set, get) => {
  const ctx: SettingsStoreContext = { set, get };
  return {
    ...initialSettings,
    isLoaded: false,
    ...createSettingsActions(ctx),
  };
});
