// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import {
  ONLINE_TERRAIN_STORAGE_KEY,
  clampCustomSelection,
  loadLastTerrainSelection,
  presetToSelection,
  saveLastTerrainSelection,
} from './terrainSelectionStorage.js';

describe('TerrainCarousel selection & persistence helpers', () => {
  it('defaults to Grand 8x8, persists last terrain, and migrates removed 5x5/6x6 presets', () => {
    window.localStorage.removeItem(ONLINE_TERRAIN_STORAGE_KEY);
    expect(loadLastTerrainSelection(false)).toMatchObject({
      terrainId: 'grand',
      gridRows: 8,
      gridCols: 8,
    });

    for (const removed of ['eclair', 'classique'] as const) {
      window.localStorage.setItem(
        ONLINE_TERRAIN_STORAGE_KEY,
        JSON.stringify({ terrainId: removed, gridRows: 5, gridCols: 5 }),
      );
      expect(loadLastTerrainSelection(true).terrainId).toBe('grand');
    }

    saveLastTerrainSelection(presetToSelection('geant'));
    expect(loadLastTerrainSelection(false)).toMatchObject({
      terrainId: 'geant',
      gridRows: 9,
      gridCols: 9,
      squareSizes: { max: 2 },
    });

    saveLastTerrainSelection(clampCustomSelection(10, 6, { max: 2 }));
    expect(loadLastTerrainSelection(true)).toMatchObject({
      terrainId: 'custom',
      gridRows: 10,
      gridCols: 6,
      squareSizes: { max: 2 },
    });
    expect(loadLastTerrainSelection(false).terrainId).toBe('grand');
  });

  it('clamps custom portrait cols <= rows and squareSizes within min(rows, cols) - 1', () => {
    const clamped = clampCustomSelection(4, 9, { max: 1 });
    expect(clamped.gridRows).toBe(4);
    expect(clamped.gridCols).toBe(4);
    expect(clamped.squareSizes).toEqual({ max: 1 });

    const shrunk = clampCustomSelection(4, 4, { max: 5 });
    expect(shrunk.squareSizes).toEqual({ max: 3 });

    const unrestricted = clampCustomSelection(8, 8, undefined);
    expect(unrestricted.squareSizes).toBeUndefined();
  });
});
