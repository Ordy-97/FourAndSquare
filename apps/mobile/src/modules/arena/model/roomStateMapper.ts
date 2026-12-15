import {
  buildArenaLevelConfig,
  type GameEndResult,
  type GameState,
} from '@fourandsquare/game-core';
import type { ArenaRoom } from './types.js';

function resolveRoomDimensions(room: ArenaRoom) {
  const gs = room.gameState;
  return {
    gridRows: gs.gridRows ?? room.gridRows ?? gs.gridSize,
    gridCols: gs.gridCols ?? room.gridCols ?? gs.gridSize,
    squareSizes: gs.squareSizes ?? room.squareSizes,
  };
}

function mapEndReason(reason: ArenaRoom['endReason']): GameEndResult['reason'] {
  if (reason === 'gridFull' || reason === 'noPotentialSquares' || reason === 'targetScoreReached') {
    return reason;
  }
  return undefined;
}

export function roomToGameState(room: ArenaRoom): GameState {
  const gs = room.gameState;
  const dims = resolveRoomDimensions(room);
  const config = buildArenaLevelConfig({
    stakeTier: room.stakeTier,
    gridSize: room.gridSize,
    ...dims,
    turnSeconds: room.turnSeconds,
    targetScore: room.targetScore,
  });

  return {
    config,
    grid: { nbRow: dims.gridRows, nbCol: dims.gridCols, cells: gs.cells },
    activePlayer: gs.activePlayer,
    movesCount: gs.movesCount,
    scores: gs.scores,
    completedSquares: gs.completedSquares,
    endResult: {
      isGameOver: room.status === 'finished' || gs.isGameOver,
      reason: mapEndReason(gs.endReason ?? room.endReason),
      winner: room.winner ?? gs.winner,
    },
  };
}
