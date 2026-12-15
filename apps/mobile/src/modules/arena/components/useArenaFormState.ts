import { useState } from 'react';
import {
  ARENA_DEFAULT_GRID_SIZE,
  ARENA_DEFAULT_TARGET_SCORE,
  ARENA_DEFAULT_TURN_SECONDS,
  toLegacyGridSize,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import {
  DEFAULT_TERRAIN_SELECTION,
  loadLastTerrainSelection,
  type TerrainSelectionValue,
} from '../../../shared/ui/index.js';
import type { ArenaCreateRoomInput } from '../model/index.js';
import type { CreateStep } from './ArenaCreateStepHeader.js';
import type { OnlineMode } from './OnlineModeTabs.js';

export function buildFriendlyInput(p: {
  readonly useTerrains: boolean;
  readonly terrain: TerrainSelectionValue;
  readonly gridSize: 5 | 6 | 8;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
}): ArenaCreateRoomInput {
  return {
    stakeTier: 'friendly',
    ...(p.useTerrains
      ? {
          gridSize: toLegacyGridSize(p.terrain.gridRows, p.terrain.gridCols),
          terrainId: p.terrain.terrainId,
          gridRows: p.terrain.gridRows,
          gridCols: p.terrain.gridCols,
          squareSizes: p.terrain.squareSizes,
        }
      : { gridSize: p.gridSize }),
    turnSeconds: p.turnSeconds,
    targetScore: p.targetScore,
  };
}

export function useArenaFormState(mode: OnlineMode) {
  const useTerrains = isFeatureEnabled('onlineTerrains');
  const [step, setStep] = useState<CreateStep>('config');
  const [stakeTier, setStakeTier] = useState<ArenaStakeTierId>('discovery');
  const [gridSize, setGridSize] = useState<5 | 6 | 8>(ARENA_DEFAULT_GRID_SIZE);
  const [terrain, setTerrain] = useState<TerrainSelectionValue>(() =>
    useTerrains ? loadLastTerrainSelection(mode === 'friendly') : DEFAULT_TERRAIN_SELECTION,
  );
  const [turnSeconds, setTurnSeconds] = useState<10 | 15 | 20>(ARENA_DEFAULT_TURN_SECONDS);
  const [targetScore, setTargetScore] = useState<0 | 3 | 5 | 10>(ARENA_DEFAULT_TARGET_SCORE);
  const effectiveTerrain =
    mode !== 'friendly' && terrain.terrainId === 'custom' ? DEFAULT_TERRAIN_SELECTION : terrain;
  return {
    useTerrains,
    step,
    setStep,
    stakeTier,
    setStakeTier,
    gridSize,
    setGridSize,
    effectiveTerrain,
    setTerrain,
    turnSeconds,
    setTurnSeconds,
    targetScore,
    setTargetScore,
  };
}
