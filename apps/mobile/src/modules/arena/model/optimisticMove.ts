import { z } from 'zod';
import { applyMove, isCellFree, type PlayerId, type Point } from '@fourandsquare/game-core';
import { roomToGameState } from './mappers.js';
import type { ArenaPendingMove, ArenaRoom } from './types.js';

export const arenaBroadcastMoveSchema = z.object({
  roomId: z.string().min(1),
  clientMoveId: z.string().min(1),
  playerRole: z.enum(['player1', 'player2']),
  move: z.object({ row: z.number().int().nonnegative(), col: z.number().int().nonnegative() }),
  baseStateVersion: z.number().int().nonnegative(),
});

export interface OptimisticMoveProjection {
  readonly nextRoom: ArenaRoom;
  readonly newSquaresCount: number;
}

export function validateAndProjectOptimisticMove(
  room: ArenaRoom,
  playerRole: PlayerId,
  move: Point,
): OptimisticMoveProjection | null {
  if (room.status !== 'playing' || room.activePlayer !== playerRole) return null;
  const gs = roomToGameState(room);
  if (!isCellFree(gs.grid, move)) return null;
  try {
    const moved = applyMove(gs, move);
    const nextState = moved.state;
    // Preserve server-owned status, stateVersion, settlement, endReason and winner.
    const nextRoom: ArenaRoom = {
      ...room,
      activePlayer: nextState.activePlayer,
      movesCount: nextState.movesCount,
      gameState: {
        ...room.gameState,
        cells: nextState.grid.cells,
        activePlayer: nextState.activePlayer,
        movesCount: nextState.movesCount,
        scores: nextState.scores,
        completedSquares: nextState.completedSquares,
      },
    };
    return { nextRoom, newSquaresCount: moved.newSquares.length };
  } catch {
    return null;
  }
}

export function shouldClearPendingMove(pending: ArenaPendingMove, serverRoom: ArenaRoom): boolean {
  if (serverRoom.id !== pending.roomId) return true;
  if (serverRoom.status !== 'playing') return true;
  if (serverRoom.stateVersion > pending.baseStateVersion) return true;
  const cell = serverRoom.gameState.cells[pending.move.row]?.[pending.move.col];
  return cell !== 'empty';
}
