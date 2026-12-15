import { z } from 'zod';
import {
  isValidSquareSizesForGrid,
  squareSizesSchema,
  type SquareSizesConfig,
} from '../config/index.js';
import {
  MAX_TERRAIN_COLS,
  MAX_TERRAIN_ROWS,
  MIN_APP_VERSION_ONLINE_TERRAINS,
  MIN_TERRAIN_DIM,
  ONLINE_TERRAIN_PRESETS,
  type AnyPresetTerrainId,
  type OnlineTerrainId,
  type OnlineTerrainPreset,
} from './terrainPresets.js';

export {
  MAX_TERRAIN_COLS,
  MAX_TERRAIN_ROWS,
  MIN_APP_VERSION_ONLINE_TERRAINS,
  MIN_TERRAIN_DIM,
  ONLINE_TERRAIN_IDS,
  ONLINE_TERRAIN_PRESETS,
  PRESET_TERRAIN_IDS,
  TODO_SPEC_TERRAIN_DURATION_MINUTES,
  onlineTerrainIdSchema,
  type AnyPresetTerrainId,
  type OnlineTerrainId,
  type OnlineTerrainPreset,
  type PresetTerrainId,
} from './terrainPresets.js';

export interface ResolvedTerrain {
  readonly terrainId: OnlineTerrainId;
  readonly gridSize: 5 | 6 | 8 | 9;
  readonly rows: number;
  readonly cols: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly minAppVersion: string;
}

export function toLegacyGridSize(rows: number, cols: number): 5 | 6 | 8 | 9 {
  if (rows === cols && (rows === 5 || rows === 6 || rows === 8 || rows === 9)) {
    return rows;
  }
  return 6;
}

export const customTerrainSchema = z
  .object({
    rows: z.number().int().min(MIN_TERRAIN_DIM).max(MAX_TERRAIN_ROWS),
    cols: z.number().int().min(MIN_TERRAIN_DIM).max(MAX_TERRAIN_COLS),
    squareSizes: squareSizesSchema.optional(),
  })
  .refine((v) => v.cols <= v.rows, { message: 'cols must be <= rows', path: ['cols'] })
  .refine((v) => isValidSquareSizesForGrid(v.rows, v.cols, v.squareSizes), {
    message: 'squareSizes.min too large for grid dimensions',
    path: ['squareSizes'],
  });

function presetToResolved(preset: OnlineTerrainPreset): ResolvedTerrain {
  const { id, rows, cols, squareSizes, minAppVersion } = preset;
  return {
    terrainId: id,
    gridSize: toLegacyGridSize(rows, cols),
    rows,
    cols,
    squareSizes,
    minAppVersion,
  };
}

function resolveFallbackId(gridSize?: number): AnyPresetTerrainId {
  return gridSize === 5
    ? 'eclair'
    : gridSize === 8
      ? 'grand'
      : gridSize === 9
        ? 'geant'
        : 'classique';
}

function resolveCustomSelection(input: {
  readonly gridSize?: number;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly allowCustom?: boolean;
}): ResolvedTerrain {
  if (input.allowCustom === false) throw new Error('CUSTOM_TERRAIN_FORBIDDEN');
  const parsed = customTerrainSchema.parse({
    rows: input.gridRows ?? input.gridSize ?? 6,
    cols: input.gridCols ?? input.gridSize ?? 6,
    squareSizes: input.squareSizes,
  });
  return {
    terrainId: 'custom',
    gridSize: toLegacyGridSize(parsed.rows, parsed.cols),
    rows: parsed.rows,
    cols: parsed.cols,
    squareSizes: parsed.squareSizes,
    minAppVersion: MIN_APP_VERSION_ONLINE_TERRAINS,
  };
}

export function resolveArenaTerrain(input: {
  readonly terrainId?: string;
  readonly gridSize?: number;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly allowCustom?: boolean;
}): ResolvedTerrain {
  const id = input.terrainId;
  if (id === 'custom') return resolveCustomSelection(input);
  if (id) {
    const preset = ONLINE_TERRAIN_PRESETS[id as AnyPresetTerrainId];
    if (!preset) throw new Error(`INVALID_TERRAIN:${id}`);
    return presetToResolved(preset);
  }
  return presetToResolved(ONLINE_TERRAIN_PRESETS[resolveFallbackId(input.gridSize)]);
}

export function isTerrainClientSupported(minAppVersion: string, clientVersion: string): boolean {
  const parse = (v: string) => v.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const [req, cur] = [parse(minAppVersion), parse(clientVersion)];
  for (let i = 0; i < 3; i += 1) {
    if ((cur[i] ?? 0) !== (req[i] ?? 0)) return (cur[i] ?? 0) > (req[i] ?? 0);
  }
  return true;
}
