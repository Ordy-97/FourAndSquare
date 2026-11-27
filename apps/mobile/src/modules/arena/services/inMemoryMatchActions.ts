import {
  ARENA_CHAT_COOLDOWN_MS,
  type ArenaQuickChatId,
  type ClockPort,
  type PlayerId,
  type RandomPort,
} from '@fourandsquare/game-core';
import type { ArenaChatMessage } from '../model/index.js';
import { ArenaTransportError, type ArenaTransportPort } from './arenaTransportPort.js';
import {
  executeInMemoryHeartbeat,
  executeInMemoryMove,
  executeInMemoryRematch,
  executeInMemoryTimeout,
  resolvePlayerRole,
} from './inMemoryMatchOps.js';
import type { createWorldSyncBridge } from './inMemorySyncBridge.js';
import {
  resolveArenaPlayer,
  settleInMemoryRoom,
  type InMemoryArenaWorld,
} from './inMemoryWorld.js';

export interface InMemoryMatchDeps {
  readonly world: InMemoryArenaWorld;
  readonly sync: ReturnType<typeof createWorldSyncBridge>;
  readonly clock: ClockPort;
  readonly random: RandomPort;
}

function getRoomOrThrow(world: InMemoryArenaWorld, roomId: string) {
  const room = world.roomsById.get(roomId);
  if (!room) throw new ArenaTransportError('ROOM_NOT_FOUND');
  return room;
}

function buildGameplayActions(
  d: InMemoryMatchDeps,
): Pick<ArenaTransportPort, 'submitMove' | 'claimTimeout' | 'heartbeat' | 'abandonMatch'> {
  return {
    async submitMove(input, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const updated = executeInMemoryMove({
        world: d.world,
        room: getRoomOrThrow(d.world, input.roomId),
        playerId: player.id,
        input,
        nowMs: d.clock.now(),
      });
      d.sync.persist(updated.id);
      return {
        room: updated,
        player: d.world.players.get(player.id) ?? player,
        serverNowMs: d.clock.now(),
      };
    },
    async claimTimeout(roomId, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const room = getRoomOrThrow(d.world, roomId);
      resolvePlayerRole(room, player.id);
      const updated = executeInMemoryTimeout(d.world, room, d.clock.now());
      d.sync.persist(updated.id);
      return {
        room: updated,
        player: d.world.players.get(player.id) ?? player,
        serverNowMs: d.clock.now(),
      };
    },
    async heartbeat(roomId, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const room = getRoomOrThrow(d.world, roomId);
      const updated = executeInMemoryHeartbeat(
        d.world,
        room,
        resolvePlayerRole(room, player.id),
        d.clock.now(),
      );
      d.sync.persist(updated.id);
      return {
        room: updated,
        player: d.world.players.get(player.id) ?? player,
        serverNowMs: d.clock.now(),
      };
    },
    async abandonMatch(roomId, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const room = getRoomOrThrow(d.world, roomId);
      const winner: PlayerId =
        resolvePlayerRole(room, player.id) === 'player1' ? 'player2' : 'player1';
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
            });
      d.sync.persist(settled.id);
      return {
        room: settled,
        player: d.world.players.get(player.id) ?? player,
        serverNowMs: d.clock.now(),
      };
    },
  };
}

function buildSocialActions(
  d: InMemoryMatchDeps,
): Pick<ArenaTransportPort, 'requestRematch' | 'sendChat' | 'subscribeToRoom'> {
  return {
    async requestRematch(roomId, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const updated = executeInMemoryRematch({
        world: d.world,
        room: getRoomOrThrow(d.world, roomId),
        playerId: player.id,
        clock: d.clock,
        random: d.random,
      });
      d.sync.persist(updated.id);
      return {
        room: updated,
        player: d.world.players.get(player.id) ?? player,
        serverNowMs: d.clock.now(),
      };
    },
    async sendChat(roomId, messageId: ArenaQuickChatId, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const role = resolvePlayerRole(getRoomOrThrow(d.world, roomId), player.id);
      const list = d.world.chatByRoomId.get(roomId) ?? [];
      const last = [...list].reverse().find((m) => m.senderId === player.id);
      if (last && d.clock.now() - Date.parse(last.createdAt) < ARENA_CHAT_COOLDOWN_MS)
        throw new ArenaTransportError('CHAT_COOLDOWN');
      const msg: ArenaChatMessage = {
        id: `chat-${d.world.idSeq++}`,
        roomId,
        senderId: player.id,
        senderRole: role,
        messageId,
        createdAt: new Date(d.clock.now()).toISOString(),
      };
      d.world.chatByRoomId.set(roomId, [...list, msg]);
      d.sync.persist(roomId, msg);
      return msg;
    },
    subscribeToRoom(roomId, _code, callbacks) {
      const set = d.world.listeners.get(roomId) ?? new Set();
      set.add(callbacks);
      d.world.listeners.set(roomId, set);
      callbacks.onStatusChange?.('connected');
      return () => {
        set.delete(callbacks);
        if (set.size === 0) d.world.listeners.delete(roomId);
      };
    },
  };
}

export function buildInMemoryMatchActions(d: InMemoryMatchDeps) {
  return { ...buildGameplayActions(d), ...buildSocialActions(d) };
}
