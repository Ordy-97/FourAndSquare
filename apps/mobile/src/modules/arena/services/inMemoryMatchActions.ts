import type { ClockPort, PlayerId, RandomPort } from '@fourandsquare/game-core';
import type { ArenaChatMessage, ArenaSubmitMoveInput } from '../model/index.js';
import { ArenaTransportError, type ArenaTransportPort } from './arenaTransportPort.js';
import { executeInMemoryHeartbeat } from './inMemoryHeartbeat.js';
import {
  executeInMemoryMove,
  executeInMemoryTimeout,
  resolvePlayerRole,
} from './inMemoryMatchOps.js';
import { rematchOp, sendChatOp, subscribeRoomOp } from './inMemorySocialActions.js';
import type { createWorldSyncBridge } from './inMemorySyncBridge.js';
import {
  resolveArenaPlayer,
  settleInMemoryRoom,
  type InMemoryArenaWorld,
  type InternalRoom,
} from './inMemoryWorld.js';

export interface InMemoryMatchDeps {
  readonly world: InMemoryArenaWorld;
  readonly sync: ReturnType<typeof createWorldSyncBridge>;
  readonly clock: ClockPort;
  readonly random: RandomPort;
}

function getRoomOrThrow(world: InMemoryArenaWorld, roomId: string): InternalRoom {
  const room = world.roomsById.get(roomId);
  if (!room) throw new ArenaTransportError('ROOM_NOT_FOUND');
  return room;
}

function finishSyncAction(
  d: InMemoryMatchDeps,
  playerId: string,
  updated: InternalRoom,
  chat?: ArenaChatMessage,
) {
  d.sync.persist(updated.id, chat);
  return {
    room: updated,
    player: d.world.players.get(playerId) ?? null,
    serverNowMs: d.clock.now(),
  };
}

async function submitMoveOp(
  d: InMemoryMatchDeps,
  input: ArenaSubmitMoveInput,
  token?: string | null,
) {
  const delayMs = import.meta.env.DEV
    ? ((globalThis as { readonly __FAS_ARENA_E2E_SUBMIT_DELAY_MS__?: number })
        .__FAS_ARENA_E2E_SUBMIT_DELAY_MS__ ?? 0)
    : 0;
  if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const room = getRoomOrThrow(d.world, input.roomId);
  return finishSyncAction(
    d,
    player.id,
    executeInMemoryMove({ world: d.world, room, playerId: player.id, input, nowMs: d.clock.now() }),
  );
}

function timeoutOp(d: InMemoryMatchDeps, roomId: string, token?: string | null) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const room = getRoomOrThrow(d.world, roomId);
  resolvePlayerRole(room, player.id);
  return finishSyncAction(d, player.id, executeInMemoryTimeout(d.world, room, d.clock.now()));
}

function heartbeatOp(d: InMemoryMatchDeps, roomId: string, token?: string | null) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const room = getRoomOrThrow(d.world, roomId);
  return finishSyncAction(
    d,
    player.id,
    executeInMemoryHeartbeat(d.world, room, resolvePlayerRole(room, player.id), d.clock.now()),
  );
}

function abandonOp(d: InMemoryMatchDeps, roomId: string, token?: string | null) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const room = getRoomOrThrow(d.world, roomId);
  const winner: PlayerId = resolvePlayerRole(room, player.id) === 'player1' ? 'player2' : 'player1';
  const settled =
    room.status === 'finished'
      ? room
      : settleInMemoryRoom({
          world: d.world,
          room,
          winner,
          reason: 'abandon',
          nextState: room.gameState,
          timeouts: room.consecutiveTimeouts,
          nowMs: d.clock.now(),
        });
  return finishSyncAction(d, player.id, settled);
}

function applyReadyState(room: InternalRoom, role: PlayerId, nowMs: number): InternalRoom {
  const readyHost = room.readyHost || role === 'player1';
  const readyGuest = room.readyGuest || role === 'player2';
  const both = readyHost && readyGuest;
  return {
    ...room,
    readyHost,
    readyGuest,
    status: both ? 'playing' : 'ready',
    turnDeadlineAt: both ? new Date(nowMs + room.turnSeconds * 1000).toISOString() : null,
    hostLastSeenMs: both ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: both ? nowMs : room.guestLastSeenMs,
    stateVersion: room.stateVersion + 1,
  };
}

function setReadyOp(d: InMemoryMatchDeps, roomId: string, token?: string | null) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const room = getRoomOrThrow(d.world, roomId);
  const role = resolvePlayerRole(room, player.id);
  if (room.status === 'playing') return finishSyncAction(d, player.id, room);
  if (room.status !== 'ready') throw new ArenaTransportError('ROOM_NOT_READY');
  const next = applyReadyState(room, role, d.clock.now());
  d.world.roomsById.set(next.id, next);
  d.world.roomsByCode.set(next.code, next);
  return finishSyncAction(d, player.id, next);
}

export function buildInMemoryMatchActions(
  d: InMemoryMatchDeps,
): Pick<
  ArenaTransportPort,
  | 'setReady'
  | 'submitMove'
  | 'broadcastMove'
  | 'claimTimeout'
  | 'heartbeat'
  | 'abandonMatch'
  | 'requestRematch'
  | 'sendChat'
  | 'subscribeToRoom'
> {
  return {
    setReady: async (roomId, token) => setReadyOp(d, roomId, token),
    submitMove: async (input, token) => submitMoveOp(d, input, token),
    broadcastMove: (roomId, _code, move) => d.sync.emitBroadcastMove(roomId, move),
    claimTimeout: async (roomId, token) => timeoutOp(d, roomId, token),
    heartbeat: async (roomId, token) => heartbeatOp(d, roomId, token),
    abandonMatch: async (roomId, token) => abandonOp(d, roomId, token),
    requestRematch: async (roomId, token) => rematchOp(d, roomId, token),
    sendChat: async (roomId, messageId, token) => sendChatOp(d, roomId, messageId, token),
    subscribeToRoom: (roomId, _code, cb) => subscribeRoomOp(d, roomId, cb),
  };
}
