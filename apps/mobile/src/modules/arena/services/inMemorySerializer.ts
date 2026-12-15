import {
  buildArenaLevelConfig,
  createGame,
  resolveArenaTerrain,
  type ArenaEndReason,
  type GameState,
  type PlayerId,
} from '@fourandsquare/game-core';
import type { ArenaCreateRoomInput, ArenaRoom, ArenaSerializedState } from '../model/index.js';

function resolveEndReason(
  state: GameState,
  endOverride?: { readonly reason: ArenaEndReason; readonly winner: PlayerId | 'draw' },
): ArenaEndReason | null {
  if (endOverride) return endOverride.reason;
  const r = state.endResult.reason;
  return r === 'gridFull' || r === 'noPotentialSquares' || r === 'targetScoreReached' ? r : null;
}

export function pickTerrainOptFields<
  T extends {
    readonly terrainId?: ArenaRoom['terrainId'];
    readonly gridRows?: number;
    readonly gridCols?: number;
    readonly squareSizes?: ArenaRoom['squareSizes'];
    readonly minAppVersion?: string;
  },
>(src: T) {
  return {
    ...(src.terrainId ? { terrainId: src.terrainId } : {}),
    ...(src.gridRows ? { gridRows: src.gridRows } : {}),
    ...(src.gridCols ? { gridCols: src.gridCols } : {}),
    ...(src.squareSizes ? { squareSizes: src.squareSizes } : {}),
    ...(src.minAppVersion ? { minAppVersion: src.minAppVersion } : {}),
  };
}

export function serializeGameState(
  state: GameState,
  input: ArenaCreateRoomInput,
  endOverride?: { readonly reason: ArenaEndReason; readonly winner: PlayerId | 'draw' },
): ArenaSerializedState {
  return {
    gridSize: input.gridSize,
    ...pickTerrainOptFields(input),
    turnSeconds: input.turnSeconds,
    targetScore: input.targetScore,
    cells: state.grid.cells,
    activePlayer: state.activePlayer,
    movesCount: state.movesCount,
    scores: state.scores,
    completedSquares: state.completedSquares,
    isGameOver: Boolean(endOverride) || state.endResult.isGameOver,
    endReason: resolveEndReason(state, endOverride),
    winner: endOverride?.winner ?? state.endResult.winner ?? null,
  };
}

export function buildInitialSerializedState(input: ArenaCreateRoomInput): ArenaSerializedState {
  const t = resolveArenaTerrain({ ...input, allowCustom: input.stakeTier === 'friendly' });
  const normalized: ArenaCreateRoomInput = {
    ...input,
    gridSize: t.gridSize,
    gridRows: t.rows,
    gridCols: t.cols,
    squareSizes: t.squareSizes,
  };
  return serializeGameState(createGame(buildArenaLevelConfig(normalized)), normalized);
}
