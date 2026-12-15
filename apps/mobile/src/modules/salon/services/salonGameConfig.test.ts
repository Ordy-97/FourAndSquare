import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { SALON_STORAGE_KEY } from '../model/index.js';
import { loadSalonConfig, setSalonStoragePort } from '../storage/salonStorage.js';
import { buildSalonLevelConfig } from './salonGameConfig.js';

describe('Salon v2 storage migration & terrain level builder', () => {
  it('migrates legacy v1 salon config to v2 preserving gridSize as rows/cols', async () => {
    const port = createMemoryStorage();
    await port.setItem(
      SALON_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        data: {
          matchType: 'ai',
          localMode: 'normal',
          chronoSeconds: 10,
          targetScore: 5,
          aiLevel: 'moyen',
          aiChronoSeconds: null,
          gridSize: 6,
        },
      }),
    );
    setSalonStoragePort(port);
    const loaded = await loadSalonConfig();
    expect(loaded.terrainId).toBe('classique');
    expect(loaded.gridRows).toBe(6);
    expect(loaded.gridCols).toBe(6);
  });

  it('builds rectangular and squareSizes level config from salon terrain selection', () => {
    const level = buildSalonLevelConfig({
      matchType: 'local',
      localMode: 'normal',
      chronoSeconds: 10,
      targetScore: null,
      aiLevel: 'easy',
      aiChronoSeconds: null,
      gridSize: 8,
      terrainId: 'custom',
      gridRows: 8,
      gridCols: 5,
      squareSizes: { min: 2 },
    });
    expect(level.nbRow).toBe(8);
    expect(level.nbCol).toBe(5);
    expect(level.squareSizes).toEqual({ min: 2 });
  });
});
