import { ARENA_CHAT_COOLDOWN_MS, type ArenaQuickChatId } from '@fourandsquare/game-core';
import type { ArenaChatMessage } from '../model/index.js';
import { ArenaTransportError, type ArenaRoomSubscriptionCallbacks } from './arenaTransportPort.js';
import { executeInMemoryRematch, resolvePlayerRole } from './inMemoryMatchOps.js';
import type { InMemoryMatchDeps } from './inMemoryMatchActions.js';
import { resolveArenaPlayer, type InternalRoom } from './inMemoryWorld.js';

function getRoom(d: InMemoryMatchDeps, roomId: string): InternalRoom {
  const room = d.world.roomsById.get(roomId);
  if (!room) throw new ArenaTransportError('ROOM_NOT_FOUND');
  return room;
}

export function rematchOp(d: InMemoryMatchDeps, roomId: string, token?: string | null) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const updated = executeInMemoryRematch({
    world: d.world,
    room: getRoom(d, roomId),
    playerId: player.id,
    clock: d.clock,
    random: d.random,
  });
  d.sync.persist(updated.id);
  return {
    room: updated,
    player: d.world.players.get(player.id) ?? null,
    serverNowMs: d.clock.now(),
  };
}

export function sendChatOp(
  d: InMemoryMatchDeps,
  roomId: string,
  messageId: ArenaQuickChatId,
  token?: string | null,
) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const role = resolvePlayerRole(getRoom(d, roomId), player.id);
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
}

export function subscribeRoomOp(
  d: InMemoryMatchDeps,
  roomId: string,
  callbacks: ArenaRoomSubscriptionCallbacks,
) {
  const set = d.world.listeners.get(roomId) ?? new Set();
  set.add(callbacks);
  d.world.listeners.set(roomId, set);
  callbacks.onStatusChange?.('connected');
  return () => {
    set.delete(callbacks);
    if (set.size === 0) d.world.listeners.delete(roomId);
  };
}
