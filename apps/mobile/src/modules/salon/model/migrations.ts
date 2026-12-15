import type { OnlineTerrainId } from '@fourandsquare/game-core';
import type { MigrationStep } from '../../../shared/storage/index.js';

function mapLegacyGridToTerrainId(gridSize: number): OnlineTerrainId {
  if (gridSize === 5) return 'eclair';
  if (gridSize === 6) return 'classique';
  if (gridSize === 8) return 'grand';
  if (gridSize === 9) return 'geant';
  return 'custom';
}

export const salonMigrations: readonly MigrationStep[] = [
  {
    toVersion: 2,
    migrate: (raw: unknown): unknown => {
      if (typeof raw !== 'object' || raw === null) return raw;
      const rec = raw as Record<string, unknown>;
      const size = typeof rec.gridSize === 'number' ? rec.gridSize : 5;
      return {
        ...rec,
        terrainId:
          typeof rec.terrainId === 'string' ? rec.terrainId : mapLegacyGridToTerrainId(size),
        gridRows: typeof rec.gridRows === 'number' ? rec.gridRows : size,
        gridCols: typeof rec.gridCols === 'number' ? rec.gridCols : size,
      };
    },
  },
];
