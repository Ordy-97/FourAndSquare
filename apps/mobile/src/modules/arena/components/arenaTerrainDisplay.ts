import {
  isTerrainClientSupported,
  type OnlineTerrainId,
  type SquareSizesConfig,
} from '@fourandsquare/game-core';
import { APP_VERSION, isFeatureEnabled } from '../../../shared/config/index.js';
import { getTerrainLabelKey } from '../../../shared/ui/index.js';

export interface ArenaTerrainBadgeInput {
  readonly gridSize: number;
  readonly terrainId?: OnlineTerrainId;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly minAppVersion?: string;
}

function isPlainLegacyTerrain(input: ArenaTerrainBadgeInput, rows: number, cols: number): boolean {
  const minSize = input.squareSizes?.min ?? 1;
  return !isFeatureEnabled('onlineTerrains') && !input.terrainId && minSize <= 1 && rows === cols;
}

export function formatArenaTerrainLabel(
  input: ArenaTerrainBadgeInput,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  const rows = input.gridRows ?? input.gridSize;
  const cols = input.gridCols ?? input.gridSize;
  const dims = `${rows}×${cols}`;
  if (isPlainLegacyTerrain(input, rows, cols)) return dims;
  const minSize = input.squareSizes?.min ?? 1;
  const name = input.terrainId ? t(getTerrainLabelKey(input.terrainId)) : '';
  const sizePart = minSize > 1 ? ` · ${t('arena.terrainMinSize', { min: minSize })}` : '';
  return name ? `${name} · ${dims}${sizePart}` : `${dims}${sizePart}`;
}

export function isArenaRoomClientSupported(minAppVersion?: string): boolean {
  if (!minAppVersion) return true;
  return isTerrainClientSupported(minAppVersion, APP_VERSION);
}
