import { resolveArenaTerrain } from '@fourandsquare/game-core';
import type { ArenaCreateRoomInput, ArenaPlayerProfile } from '../model/index.js';
import { ArenaTransportError } from './arenaTransportPort.js';
import {
  buildInitialSerializedState,
  type InMemoryArenaWorld,
  type InternalRoom,
} from './inMemoryWorld.js';

const WAITING_ROOM_DEFAULTS = {
  status: 'waiting' as const,
  guestId: null,
  guestPseudo: null,
  guestAvatar: null,
  readyHost: false,
  readyGuest: false,
  stateVersion: 0,
  activePlayer: 'player1' as const,
  movesCount: 0,
  turnDeadlineAt: null,
  consecutiveTimeouts: { player1: 0, player2: 0 },
  disconnectedPlayer: null,
  disconnectDeadlineAt: null,
  endReason: null,
  winner: null,
  settlement: null,
  rematchHostReady: false,
  rematchGuestReady: false,
  rematchRoomCode: null,
  processedMoveIds: [] as readonly string[],
  guestLastSeenMs: null,
};

function resolveValidatedRoomTerrain(input: ArenaCreateRoomInput) {
  try {
    return resolveArenaTerrain({ ...input, allowCustom: input.stakeTier === 'friendly' });
  } catch {
    throw new ArenaTransportError('INVALID_TERRAIN');
  }
}

export function assembleWaitingRoom(
  world: InMemoryArenaWorld,
  player: ArenaPlayerProfile,
  input: ArenaCreateRoomInput,
  meta: { readonly code: string; readonly stake: number; readonly nowMs: number },
): InternalRoom {
  const t = resolveValidatedRoomTerrain(input);
  const gameState = buildInitialSerializedState({
    ...input,
    gridSize: t.gridSize,
    gridRows: t.rows,
    gridCols: t.cols,
    squareSizes: t.squareSizes,
  });
  return {
    id: `room-${world.idSeq++}`,
    code: meta.code,
    stakeTier: input.stakeTier,
    stakeAmount: meta.stake,
    potAmount: meta.stake,
    gridSize: t.gridSize,
    terrainId: t.terrainId,
    gridRows: t.rows,
    gridCols: t.cols,
    ...(t.squareSizes ? { squareSizes: t.squareSizes } : {}),
    minAppVersion: t.minAppVersion,
    turnSeconds: input.turnSeconds,
    targetScore: input.targetScore,
    hostId: player.id,
    hostPseudo: player.pseudo,
    hostAvatar: player.avatarSeed,
    gameState,
    hostLastSeenMs: meta.nowMs,
    ...WAITING_ROOM_DEFAULTS,
  };
}
