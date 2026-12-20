import { ArenaApiError } from './http.ts';
import type { ArenaStakeTierId, SquareSizesConfig } from './types.ts';

export type ServerPresetId = 'grand' | 'geant' | 'eclair' | 'classique';
export type ServerTerrainId = ServerPresetId | 'custom';

export interface ValidatedTerrain {
  readonly terrainId: ServerTerrainId;
  readonly gridSize: number;
  readonly gridRows: number;
  readonly gridCols: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly minAppVersion: string;
}

const PRESETS: Readonly<Record<ServerPresetId, ValidatedTerrain>> = {
  grand: { terrainId: 'grand', gridSize: 8, gridRows: 8, gridCols: 8, minAppVersion: '0.1.0' },
  geant: {
    terrainId: 'geant',
    gridSize: 9,
    gridRows: 9,
    gridCols: 9,
    squareSizes: { max: 2 },
    minAppVersion: '0.1.1',
  },
  eclair: { terrainId: 'eclair', gridSize: 5, gridRows: 5, gridCols: 5, minAppVersion: '0.1.0' },
  classique: {
    terrainId: 'classique',
    gridSize: 6,
    gridRows: 6,
    gridCols: 6,
    minAppVersion: '0.1.0',
  },
};

const ALLOWED_LEGACY_SIZES = new Set([5, 6, 8, 9]);

function readIntOpt(val: unknown): number | undefined {
  return typeof val === 'number' ? Math.floor(val) : undefined;
}

function assertSquareBounds(
  min: number | undefined,
  max: number | undefined,
  maxDim: number,
): void {
  const invalidMin = min !== undefined && (min < 1 || min > maxDim);
  const invalidMax =
    max !== undefined && (max < 1 || max > maxDim || (min !== undefined && max < min));
  if (invalidMin || invalidMax) throw new ArenaApiError('INVALID_TERRAIN', 400);
}

function parseSquareSizes(raw: unknown, rows: number, cols: number): SquareSizesConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  const min = readIntOpt(rec.min);
  const max = readIntOpt(rec.max);
  assertSquareBounds(min, max, Math.min(rows, cols) - 1);
  if (min === undefined && max === undefined) return undefined;
  return { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) };
}

function readCustomDims(body: Record<string, unknown>): { rows: number; cols: number } {
  const rows = readIntOpt(body.gridRows) ?? 0;
  const cols = readIntOpt(body.gridCols) ?? 0;
  const valid = rows >= 4 && rows <= 10 && cols >= 4 && cols <= 9 && cols <= rows;
  if (!valid) throw new ArenaApiError('INVALID_TERRAIN', 400);
  return { rows, cols };
}

function validateCustomTerrain(
  body: Record<string, unknown>,
  tier: ArenaStakeTierId,
): ValidatedTerrain {
  if (tier !== 'friendly') throw new ArenaApiError('INVALID_TERRAIN', 400);
  const { rows, cols } = readCustomDims(body);
  const squareSizes = parseSquareSizes(body.squareSizes, rows, cols);
  const gridSize = rows === cols && ALLOWED_LEGACY_SIZES.has(rows) ? rows : 6;
  return {
    terrainId: 'custom',
    gridSize,
    gridRows: rows,
    gridCols: cols,
    squareSizes,
    minAppVersion: '0.1.1',
  };
}

export function parseValidatedTerrain(
  body: Record<string, unknown>,
  tier: ArenaStakeTierId,
): ValidatedTerrain {
  const tid = body.terrainId;
  if (typeof tid === 'string') {
    if (tid === 'custom') return validateCustomTerrain(body, tier);
    const preset = PRESETS[tid as ServerPresetId];
    if (!preset) throw new ArenaApiError('INVALID_TERRAIN', 400);
    return preset;
  }
  const gridSize = body.gridSize;
  if (
    gridSize !== undefined &&
    (typeof gridSize !== 'number' || !ALLOWED_LEGACY_SIZES.has(gridSize))
  ) {
    throw new ArenaApiError('INVALID_TERRAIN', 400);
  }
  if (gridSize === 5) return PRESETS.eclair;
  if (gridSize === 8) return PRESETS.grand;
  if (gridSize === 9) return PRESETS.geant;
  return PRESETS.classique;
}
