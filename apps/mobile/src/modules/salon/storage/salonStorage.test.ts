import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { DEFAULT_SALON_CONFIG, type SalonConfig } from '../model/index.js';
import { loadSalonConfig, saveSalonConfig, setSalonStoragePort } from './salonStorage.js';

describe('salonStorage', () => {
  let memory: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    memory = createMemoryStorage();
    setSalonStoragePort(memory);
  });

  it('loads default config when storage is empty', async () => {
    const loaded = await loadSalonConfig();
    expect(loaded).toEqual(DEFAULT_SALON_CONFIG);
  });

  it('saves and reloads custom config with player names', async () => {
    const custom: SalonConfig = {
      matchType: 'ai',
      localMode: 'chronoTurn',
      chronoSeconds: 15,
      targetScore: 5,
      aiLevel: 'hard',
      aiChronoSeconds: 10,
      gridSize: 6,
      player1Name: 'Alice',
      player2Name: 'Bob',
    };
    await saveSalonConfig(custom);
    const loaded = await loadSalonConfig();
    expect(loaded).toEqual(custom);
  });

  it('falls back to default config on corrupted storage', async () => {
    await memory.setItem('fourandsquare:salon:v1', 'not-valid-json');
    const loaded = await loadSalonConfig();
    expect(loaded).toEqual(DEFAULT_SALON_CONFIG);
  });
});
