import { z } from 'zod';
import {
  isValidSquareSizesForGrid,
  squareSizesSchema,
  type SquareSizesConfig,
} from '../config/index.js';

export const ONLINE_TERRAIN_IDS = ['grand', 'geant', 'eclair', 'classique', 'custom'] as const;
export const PRESET_TERRAIN_IDS = ['grand', 'geant', 'eclair', 'classique'] as const;
export type OnlineTerrainId = (typeof ONLINE_TERRAIN_IDS)[number];
export type PresetTerrainId = (typeof PRESET_TERRAIN_IDS)[number];

export const MIN_TERRAIN_DIM = 4;
export const MAX_TERRAIN_ROWS = 10;
export const MAX_TERRAIN_COLS = 9;
export const MIN_APP_VERSION_ONLINE_TERRAINS = '0.1.1';

// TODO(spec): Indicative durations (minutes) for each online terrain card pending live match telemetry.
export const TODO_SPEC_TERRAIN_DURATION_MINUTES: Readonly<Record<OnlineTerrainId, number>> = {
  grand: 8,
  geant: 10,
  eclair: 3,
  classique: 5,
  custom: 6,
};

export interface OnlineTerrainPreset {
  readonly id: PresetTerrainId;
  readonly rows: number;
  readonly cols: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly indicativeMinutes: number;
  readonly minAppVersion: string;
}

export const ONLINE_TERRAIN_PRESETS: Readonly<Record<PresetTerrainId, OnlineTerrainPreset>> = {
  grand: {
    id: 'grand',
    rows: 8,
    cols: 8,
    indicativeMinutes: TODO_SPEC_TERRAIN_DURATION_MINUTES.grand,
    minAppVersion: '0.1.0',
  },
  geant: {
    id: 'geant',
    rows: 9,
    cols: 9,
    squareSizes: { min: 2 },
    indicativeMinutes: TODO_SPEC_TERRAIN_DURATION_MINUTES.geant,
    minAppVersion: MIN_APP_VERSION_ONLINE_TERRAINS,
  },
  eclair: {
    id: 'eclair',
    rows: 5,
    cols: 5,
    indicativeMinutes: TODO_SPEC_TERRAIN_DURATION_MINUTES.eclair,
    minAppVersion: '0.1.0',
  },
  classique: {
    id: 'classique',
    rows: 6,
    cols: 6,
    indicativeMinutes: TODO_SPEC_TERRAIN_DURATION_MINUTES.classique,
    minAppVersion: '0.1.0',
  },
};

export const onlineTerrainIdSchema = z.enum(ONLINE_TERRAIN_IDS);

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

function resolveFallbackId(gridSize?: number): PresetTerrainId {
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
    const preset = ONLINE_TERRAIN_PRESETS[id as PresetTerrainId];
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
