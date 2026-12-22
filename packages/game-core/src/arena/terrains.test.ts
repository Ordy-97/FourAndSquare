import { describe, expect, it } from 'vitest';
import { isTerrainClientSupported, PRESET_TERRAIN_IDS, resolveArenaTerrain } from './terrains.js';

describe('Online terrains catalog & validation', () => {
  it('exposes only 8x8 and 9x9 presets while still resolving legacy grid sizes', () => {
    expect(PRESET_TERRAIN_IDS).toEqual(['grand', 'geant']);
    const geant = resolveArenaTerrain({ terrainId: 'geant' });
    expect(geant.rows).toBe(9);
    expect(geant.cols).toBe(9);
    expect(geant.squareSizes).toEqual({ max: 2 });
    expect(resolveArenaTerrain({ gridSize: 5 }).rows).toBe(5);
  });

  it('validates custom terrains and rejects invalid dims, landscape, or forbidden staked custom', () => {
    const custom = resolveArenaTerrain({
      terrainId: 'custom',
      gridRows: 10,
      gridCols: 6,
      squareSizes: { max: 1 },
      allowCustom: true,
    });
    expect(custom.rows).toBe(10);
    expect(custom.cols).toBe(6);
    expect(custom.squareSizes).toEqual({ max: 1 });

    const unrestricted = resolveArenaTerrain({
      terrainId: 'custom',
      gridRows: 8,
      gridCols: 6,
      allowCustom: true,
    });
    expect(unrestricted.squareSizes).toBeUndefined();
    expect(() =>
      resolveArenaTerrain({ terrainId: 'custom', gridRows: 7, gridCols: 7, allowCustom: false }),
    ).toThrow(/CUSTOM_TERRAIN_FORBIDDEN/);
    expect(() =>
      resolveArenaTerrain({ terrainId: 'custom', gridRows: 4, gridCols: 7, allowCustom: true }),
    ).toThrow();
    expect(() =>
      resolveArenaTerrain({
        terrainId: 'custom',
        gridRows: 4,
        gridCols: 4,
        squareSizes: { min: 4 },
        allowCustom: true,
      }),
    ).toThrow();
    expect(() => resolveArenaTerrain({ terrainId: 'forged' })).toThrow(/INVALID_TERRAIN/);
  });

  it('checks semver compatibility for terrain minimum app version', () => {
    expect(isTerrainClientSupported('1.5.0', '1.5.0')).toBe(true);
    expect(isTerrainClientSupported('1.5.0', '1.6.0')).toBe(true);
    expect(isTerrainClientSupported('1.5.0', '1.4.9')).toBe(false);
  });
});
