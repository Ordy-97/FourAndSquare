import { create } from 'zustand';
import i18next from 'i18next';
import {
  type SettingsData,
  type SettingsState,
  type SupportedLanguage,
  type ThemeMode,
} from '../model/index.js';
import {
  applyAudioAndHaptics,
  applyDOMPreferences,
  getInitialSettings,
} from './applyPreferences.js';
import { getSettingsStorage } from './settingsStorage.js';

interface SettingsStoreContext {
  readonly set: (partial: Partial<SettingsState>) => void;
  readonly get: () => SettingsState;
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
    themeMode: state.themeMode,
    coachEnabled: state.coachEnabled,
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
        themeMode: data.themeMode,
        coachEnabled: data.coachEnabled,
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
    setThemeMode: (mode: ThemeMode) => updateSetting(ctx, 'themeMode', mode),
    setCoachEnabled: (enabled: boolean) => updateSetting(ctx, 'coachEnabled', enabled),
    toggleSound: () => updateSetting(ctx, 'soundEnabled', !ctx.get().soundEnabled),
    toggleHaptics: () => updateSetting(ctx, 'hapticsEnabled', !ctx.get().hapticsEnabled),
    toggleColorBlindMode: () => updateSetting(ctx, 'colorBlindMode', !ctx.get().colorBlindMode),
    toggleReduceMotion: () => updateSetting(ctx, 'reduceMotion', !ctx.get().reduceMotion),
    toggleCoachEnabled: () => updateSetting(ctx, 'coachEnabled', !ctx.get().coachEnabled),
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
