import { create } from 'zustand';
import { DEFAULT_SETTINGS, type SettingsData, type SettingsState } from '../model/index.js';
import { getSettingsStorage } from './settingsStorage.js';

interface SettingsStoreContext {
  readonly set: (partial: Partial<SettingsState>) => void;
  readonly get: () => SettingsState;
}

async function persistSettings(data: SettingsData): Promise<void> {
  await getSettingsStorage().save(data);
}

async function updateSound(ctx: SettingsStoreContext, soundEnabled: boolean): Promise<void> {
  ctx.set({ soundEnabled });
  await persistSettings({ soundEnabled, hapticsEnabled: ctx.get().hapticsEnabled });
}

async function updateHaptics(ctx: SettingsStoreContext, hapticsEnabled: boolean): Promise<void> {
  ctx.set({ hapticsEnabled });
  await persistSettings({ soundEnabled: ctx.get().soundEnabled, hapticsEnabled });
}

function createSettingsActions(ctx: SettingsStoreContext) {
  return {
    load: async (): Promise<void> => {
      const data = await getSettingsStorage().load();
      ctx.set({
        soundEnabled: data.soundEnabled,
        hapticsEnabled: data.hapticsEnabled,
        isLoaded: true,
      });
    },
    setSoundEnabled: (enabled: boolean) => updateSound(ctx, enabled),
    setHapticsEnabled: (enabled: boolean) => updateHaptics(ctx, enabled),
    toggleSound: () => updateSound(ctx, !ctx.get().soundEnabled),
    toggleHaptics: () => updateHaptics(ctx, !ctx.get().hapticsEnabled),
  };
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const ctx: SettingsStoreContext = { set, get };
  return {
    ...DEFAULT_SETTINGS,
    isLoaded: false,
    ...createSettingsActions(ctx),
  };
});
