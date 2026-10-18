import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../shared/storage/index.js';
import { setSettingsStoragePort, useSettingsStore } from './index.js';

describe('Settings Module Store & Persistence', () => {
  it('loads defaults and persists sound and haptics preferences', async () => {
    const memory = createMemoryStorage();
    setSettingsStoragePort(memory);

    const store = useSettingsStore.getState();
    await store.load();

    expect(useSettingsStore.getState().soundEnabled).toBe(true);
    expect(useSettingsStore.getState().hapticsEnabled).toBe(true);

    await useSettingsStore.getState().toggleSound();
    expect(useSettingsStore.getState().soundEnabled).toBe(false);

    await useSettingsStore.getState().setHapticsEnabled(false);
    expect(useSettingsStore.getState().hapticsEnabled).toBe(false);

    // Verify stored in memory
    const stored = await memory.getItem('fourandsquare:settings:v1');
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored ?? '{}')).toMatchObject({
      version: 1,
      data: {
        soundEnabled: false,
        hapticsEnabled: false,
      },
    });
  });
});
