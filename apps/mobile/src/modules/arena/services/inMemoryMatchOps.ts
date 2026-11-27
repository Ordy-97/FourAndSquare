import {
  ARENA_MAX_CONSECUTIVE_TIMEOUTS,
  ARENA_RECONNECT_GRACE_SECONDS,
  applyMove,
  roomToGameStateRaw,
  type PlayerId,
} from './inMemoryStateBridge.js';
import {
  serializeGameState,
  settleInMemoryRoom,
  type InMemoryArenaWorld,
  type InternalRoom,
} from './inMemoryWorld.js';
import { resolvePlayerRole } from './inMemoryRematch.js';
import { ArenaTransportError } from './arenaTransportPort.js';
import type { ArenaSerializedState, ArenaSubmitMoveInput } from '../model/index.js';

export { executeInMemoryRematch, resolvePlayerRole } from './inMemoryRematch.js';

function saveRoom(world: InMemoryArenaWorld, room: InternalRoom): InternalRoom {
  world.roomsById.set(room.id, room);
  world.roomsByCode.set(room.code, room);
  return room;
}

function buildMovedRoom(
  room: InternalRoom,
  role: PlayerId,
  nextSerialized: ArenaSerializedState,
  meta: { readonly clientMoveId: string; readonly nowMs: number },
): InternalRoom {
  const clearDc = room.disconnectedPlayer === role;
  return {
    ...room,
    gameState: nextSerialized,
    activePlayer: nextSerialized.activePlayer,
    movesCount: nextSerialized.movesCount,
    consecutiveTimeouts: { ...room.consecutiveTimeouts, [role]: 0 },
    turnDeadlineAt: new Date(meta.nowMs + room.turnSeconds * 1000).toISOString(),
    disconnectedPlayer: clearDc ? null : room.disconnectedPlayer,
    disconnectDeadlineAt: clearDc ? null : room.disconnectDeadlineAt,
    hostLastSeenMs: role === 'player1' ? meta.nowMs : room.hostLastSeenMs,
    guestLastSeenMs: role === 'player2' ? meta.nowMs : room.guestLastSeenMs,
    stateVersion: room.stateVersion + 1,
    processedMoveIds: [...room.processedMoveIds, meta.clientMoveId],
  };
}

export function executeInMemoryMove(params: {
  readonly world: InMemoryArenaWorld;
  readonly room: InternalRoom;
  readonly playerId: string;
  readonly input: ArenaSubmitMoveInput;
  readonly nowMs: number;
}): InternalRoom {
  const { world, room, playerId, input, nowMs } = params;
  const role = resolvePlayerRole(room, playerId);
  if (room.processedMoveIds.includes(input.clientMoveId)) return room;
  if (room.status !== 'playing') throw new ArenaTransportError('ROOM_NOT_PLAYING');
  if (room.activePlayer !== role) throw new ArenaTransportError('NOT_YOUR_TURN');

  const moved = applyMove(roomToGameStateRaw(room), input.move);
  const cfg = {
    stakeTier: room.stakeTier,
    gridSize: room.gridSize,
    turnSeconds: room.turnSeconds,
    targetScore: room.targetScore,
  };
  const nextSerialized = serializeGameState(moved.state, cfg);

  if (nextSerialized.isGameOver && nextSerialized.endReason && nextSerialized.winner) {
    return settleInMemoryRoom({
      world,
      room: { ...room, processedMoveIds: [...room.processedMoveIds, input.clientMoveId] },
      winner: nextSerialized.winner,
      reason: nextSerialized.endReason,
      nextState: nextSerialized,
      timeouts: { ...room.consecutiveTimeouts, [role]: 0 },
    });
  }
  return saveRoom(
    world,
    buildMovedRoom(room, role, nextSerialized, { clientMoveId: input.clientMoveId, nowMs }),
  );
}

function isDcGraceExpired(room: InternalRoom, nowMs: number): boolean {
  return Boolean(
    room.disconnectedPlayer &&
    room.disconnectDeadlineAt &&
    nowMs >= Date.parse(room.disconnectDeadlineAt),
  );
}

function isTurnTimedOut(room: InternalRoom, nowMs: number): boolean {
  return Boolean(room.turnDeadlineAt && nowMs >= Date.parse(room.turnDeadlineAt) - 250);
}

export function executeInMemoryTimeout(
  world: InMemoryArenaWorld,
  room: InternalRoom,
  nowMs: number,
): InternalRoom {
  if (room.status !== 'playing') return room;
  if (isDcGraceExpired(room, nowMs)) {
    const winner: PlayerId = room.disconnectedPlayer === 'player1' ? 'player2' : 'player1';
    return settleInMemoryRoom({
      world,
      room,
      winner,
      reason: 'forfeitDisconnect',
      nextState: room.gameState,
      timeouts: room.consecutiveTimeouts,
    });
  }
  if (!isTurnTimedOut(room, nowMs)) return room;

  const timedOutRole = room.activePlayer;
  const nextCount = (room.consecutiveTimeouts[timedOutRole] ?? 0) + 1;
  const nextTimeouts = { ...room.consecutiveTimeouts, [timedOutRole]: nextCount };
  if (nextCount >= ARENA_MAX_CONSECUTIVE_TIMEOUTS) {
    return settleInMemoryRoom({
      world,
      room,
      winner: timedOutRole === 'player1' ? 'player2' : 'player1',
      reason: 'forfeitTimeout',
      nextState: room.gameState,
      timeouts: nextTimeouts,
    });
  }

  const nextActive: PlayerId = timedOutRole === 'player1' ? 'player2' : 'player1';
  const nextMoves = timedOutRole === 'player1' ? room.movesCount + 1 : room.movesCount;
  return saveRoom(world, {
    ...room,
    gameState: { ...room.gameState, activePlayer: nextActive, movesCount: nextMoves },
    activePlayer: nextActive,
    movesCount: nextMoves,
    consecutiveTimeouts: nextTimeouts,
    turnDeadlineAt: new Date(nowMs + room.turnSeconds * 1000).toISOString(),
    stateVersion: room.stateVersion + 1,
  });
}

function resolveHeartbeatDisconnect(room: InternalRoom, role: PlayerId, nowMs: number) {
  const oppRole: PlayerId = role === 'player1' ? 'player2' : 'player1';
  const oppLastSeen = oppRole === 'player1' ? room.hostLastSeenMs : room.guestLastSeenMs;
  const clearingSelf = room.disconnectedPlayer === role;
  let dcPlayer = clearingSelf ? null : room.disconnectedPlayer;
  let dcDeadline = clearingSelf ? null : room.disconnectDeadlineAt;
  if (oppLastSeen !== null && nowMs - oppLastSeen >= 12000 && !dcPlayer) {
    dcPlayer = oppRole;
    dcDeadline = new Date(nowMs + ARENA_RECONNECT_GRACE_SECONDS * 1000).toISOString();
  }
  return { dcPlayer, dcDeadline };
}

export function executeInMemoryHeartbeat(
  world: InMemoryArenaWorld,
  room: InternalRoom,
  role: PlayerId,
  nowMs: number,
): InternalRoom {
  if (room.status !== 'playing') return room;
  const { dcPlayer, dcDeadline } = resolveHeartbeatDisconnect(room, role, nowMs);
  if (dcPlayer && dcDeadline && nowMs >= Date.parse(dcDeadline)) {
    const winner: PlayerId = dcPlayer === 'player1' ? 'player2' : 'player1';
    return settleInMemoryRoom({
      world,
      room,
      winner,
      reason: 'forfeitDisconnect',
      nextState: room.gameState,
      timeouts: room.consecutiveTimeouts,
    });
  }
  return saveRoom(world, {
    ...room,
    hostLastSeenMs: role === 'player1' ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: role === 'player2' ? nowMs : room.guestLastSeenMs,
    disconnectedPlayer: dcPlayer,
    disconnectDeadlineAt: dcDeadline,
  });
}
