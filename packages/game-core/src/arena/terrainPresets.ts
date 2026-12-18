import { z } from 'zod';
import { type SquareSizesConfig } from '../config/index.js';

export const ONLINE_TERRAIN_IDS = ['grand', 'geant', 'eclair', 'classique', 'custom'] as const;
export const PRESET_TERRAIN_IDS = ['grand', 'geant'] as const;
export type OnlineTerrainId = (typeof ONLINE_TERRAIN_IDS)[number];
export type PresetTerrainId = (typeof PRESET_TERRAIN_IDS)[number];
export type AnyPresetTerrainId = Exclude<OnlineTerrainId, 'custom'>;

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
  readonly id: AnyPresetTerrainId;
  readonly rows: number;
  readonly cols: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly indicativeMinutes: number;
  readonly minAppVersion: string;
}

export const ONLINE_TERRAIN_PRESETS: Readonly<Record<AnyPresetTerrainId, OnlineTerrainPreset>> = {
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
