import {
  MIN_TERRAIN_DIM,
  ONLINE_TERRAIN_IDS,
  ONLINE_TERRAIN_PRESETS,
  PRESET_TERRAIN_IDS,
  resolveArenaTerrain,
  type OnlineTerrainId,
  type PresetTerrainId,
  type SquareSizesConfig,
} from '@fourandsquare/game-core';
import { z } from 'zod';

export const ONLINE_TERRAIN_STORAGE_KEY = 'fourandsquare:online_terrain:v1';

export interface TerrainSelectionValue {
  readonly terrainId: OnlineTerrainId;
  readonly gridRows: number;
  readonly gridCols: number;
  readonly squareSizes?: SquareSizesConfig;
}

export const DEFAULT_TERRAIN_SELECTION: TerrainSelectionValue = Object.freeze({
  terrainId: 'grand',
  gridRows: 8,
  gridCols: 8,
});

const storedTerrainSchema = z.object({
  terrainId: z.enum(ONLINE_TERRAIN_IDS),
  gridRows: z.number().int().min(4).max(10),
  gridCols: z.number().int().min(4).max(9),
  squareSizes: z
    .object({
      min: z.number().int().min(1).max(8).optional(),
      max: z.number().int().min(1).max(8).optional(),
    })
    .optional(),
});

function isSelectablePreset(id: OnlineTerrainId): id is PresetTerrainId {
  return (PRESET_TERRAIN_IDS as readonly string[]).includes(id);
}

export function loadLastTerrainSelection(allowCustom: boolean): TerrainSelectionValue {
  if (typeof window === 'undefined') return DEFAULT_TERRAIN_SELECTION;
  try {
    const raw = window.localStorage.getItem(ONLINE_TERRAIN_STORAGE_KEY);
    if (!raw) return DEFAULT_TERRAIN_SELECTION;
    const parsed = storedTerrainSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return DEFAULT_TERRAIN_SELECTION;
    const { terrainId } = parsed.data;
    if (terrainId === 'custom' && !allowCustom) return DEFAULT_TERRAIN_SELECTION;
    if (terrainId !== 'custom' && !isSelectablePreset(terrainId)) return DEFAULT_TERRAIN_SELECTION;
    const resolved = resolveArenaTerrain({ ...parsed.data, allowCustom });
    return {
      terrainId: resolved.terrainId,
      gridRows: resolved.rows,
      gridCols: resolved.cols,
      ...(resolved.squareSizes ? { squareSizes: resolved.squareSizes } : {}),
    };
  } catch {
    return DEFAULT_TERRAIN_SELECTION;
  }
}

export function saveLastTerrainSelection(value: TerrainSelectionValue): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONLINE_TERRAIN_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage quota or restricted mode; ignore safely
  }
}

export function presetToSelection(id: PresetTerrainId): TerrainSelectionValue {
  const preset = ONLINE_TERRAIN_PRESETS[id];
  return {
    terrainId: preset.id,
    gridRows: preset.rows,
    gridCols: preset.cols,
    ...(preset.squareSizes ? { squareSizes: preset.squareSizes } : {}),
  };
}

export function clampCustomSelection(
  rows: number,
  cols: number,
  squareSizes?: SquareSizesConfig,
): TerrainSelectionValue {
  const safeRows = Math.min(10, Math.max(MIN_TERRAIN_DIM, rows));
  const safeCols = Math.min(Math.min(9, safeRows), Math.max(MIN_TERRAIN_DIM, cols));
  const maxPossible = Math.max(1, Math.min(safeRows, safeCols) - 1);
  if (squareSizes?.max !== undefined) {
    const clampedMax = Math.min(maxPossible, Math.max(1, squareSizes.max));
    return {
      terrainId: 'custom',
      gridRows: safeRows,
      gridCols: safeCols,
      squareSizes: { max: clampedMax },
    };
  }
  const currentMin = squareSizes?.min ?? 1;
  const clampedMin = Math.min(maxPossible, Math.max(1, currentMin));
  return {
    terrainId: 'custom',
    gridRows: safeRows,
    gridCols: safeCols,
    ...(clampedMin > 1 ? { squareSizes: { min: clampedMin } } : {}),
  };
}

export function hasSquareSizeRestriction(squareSizes?: SquareSizesConfig): boolean {
  if (!squareSizes) return false;
  return squareSizes.max !== undefined || (squareSizes.min !== undefined && squareSizes.min > 1);
}

export function formatTerrainSquareSizeLabel(
  squareSizes: SquareSizesConfig | undefined,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string | null {
  if (!squareSizes) return null;
  if (squareSizes.max !== undefined) {
    return t('arena.terrainMaxSize', { max: squareSizes.max });
  }
  if (squareSizes.min !== undefined && squareSizes.min > 1) {
    return t('arena.terrainMinSize', { min: squareSizes.min });
  }
  return null;
}

const TERRAIN_LABEL_KEY: Readonly<Record<OnlineTerrainId, string>> = {
  grand: 'arena.terrainGrand',
  geant: 'arena.terrainGeant',
  eclair: 'arena.terrainEclair',
  classique: 'arena.terrainClassique',
  custom: 'arena.terrainCustom',
};

export function getTerrainLabelKey(id: OnlineTerrainId): string {
  return TERRAIN_LABEL_KEY[id];
}
