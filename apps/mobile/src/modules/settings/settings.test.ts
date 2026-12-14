// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { capacitorHapticsPort } from '../../shared/lib/ports/index.js';
import { createMemoryStorage } from '../../shared/storage/index.js';
import { setSettingsStoragePort, useSettingsStore } from './index.js';

describe('Settings Module Store & Persistence', () => {
  it('loads defaults and persists preferences across all sections', async () => {
    const memory = createMemoryStorage();
    setSettingsStoragePort(memory);

    const store = useSettingsStore.getState();
    await store.load();

    expect(useSettingsStore.getState().soundEnabled).toBe(true);
    expect(useSettingsStore.getState().hapticsEnabled).toBe(true);
    expect(useSettingsStore.getState().language).toBe('fr');
    expect(useSettingsStore.getState().colorBlindMode).toBe(false);
    expect(useSettingsStore.getState().reduceMotion).toBe(false);
    expect(useSettingsStore.getState().themeMode).toBe('system');
    expect(useSettingsStore.getState().coachEnabled).toBe(true);

    await useSettingsStore.getState().toggleCoachEnabled();
    expect(useSettingsStore.getState().coachEnabled).toBe(false);

    await useSettingsStore.getState().toggleSound();
    expect(useSettingsStore.getState().soundEnabled).toBe(false);

    await useSettingsStore.getState().setHapticsEnabled(false);
    expect(useSettingsStore.getState().hapticsEnabled).toBe(false);
    expect(capacitorHapticsPort.isEnabled?.()).toBe(false);

    await useSettingsStore.getState().setLanguage('en');
    expect(useSettingsStore.getState().language).toBe('en');

    await useSettingsStore.getState().toggleColorBlindMode();
    expect(useSettingsStore.getState().colorBlindMode).toBe(true);

    await useSettingsStore.getState().setReduceMotion(true);
    expect(useSettingsStore.getState().reduceMotion).toBe(true);

    await useSettingsStore.getState().setThemeMode('dark');
    expect(useSettingsStore.getState().themeMode).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    const stored = await memory.getItem('fourandsquare:settings:v1');
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored ?? '{}')).toMatchObject({
      version: 1,
      data: {
        soundEnabled: false,
        hapticsEnabled: false,
        language: 'en',
        colorBlindMode: true,
        reduceMotion: true,
        themeMode: 'dark',
        coachEnabled: false,
      },
    });

    await useSettingsStore.getState().setThemeMode('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    // Re-enable haptics and verify sync
    await useSettingsStore.getState().setHapticsEnabled(true);
    expect(capacitorHapticsPort.isEnabled?.()).toBe(true);
  });

  it('defaults themeMode to system when loading legacy v1 settings without themeMode', async () => {
    const memory = createMemoryStorage();
    await memory.setItem(
      'fourandsquare:settings:v1',
      JSON.stringify({
        version: 1,
        data: {
          soundEnabled: false,
          hapticsEnabled: true,
          language: 'en',
          colorBlindMode: true,
          reduceMotion: false,
        },
      }),
    );
    setSettingsStoragePort(memory);

    await useSettingsStore.getState().load();

    expect(useSettingsStore.getState().soundEnabled).toBe(false);
    expect(useSettingsStore.getState().language).toBe('en');
    expect(useSettingsStore.getState().themeMode).toBe('system');
  });
});
