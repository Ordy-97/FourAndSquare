import {
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  generateRoomCode,
  normalizeRoomCode,
  type ClockPort,
  type RandomPort,
} from '@fourandsquare/game-core';
import type { ArenaCreateRoomInput, ArenaPlayerProfile } from '../model/index.js';
import { ArenaTransportError } from './arenaTransportPort.js';
import { mapAffordabilityErrorCode } from './inMemoryFriendlyQuota.js';
import { assembleWaitingRoom } from './inMemoryRoomFactory.js';
import { resolveArenaPlayer, type InMemoryArenaWorld, type InternalRoom } from './inMemoryWorld.js';

export function opCreateRoom(
  world: InMemoryArenaWorld,
  input: ArenaCreateRoomInput,
  token: string | null | undefined,
  deps: { readonly clock: ClockPort; readonly random: RandomPort },
) {
  const player = resolveArenaPlayer(world, token);
  const check = canAffordArenaTier(
    input.stakeTier,
    player.coins,
    player.xp,
    Boolean(player.isArenaUnlocked),
  );
  if (!check.allowed) throw new ArenaTransportError(mapAffordabilityErrorCode(check.reason));
  const tier = ARENA_STAKE_TIERS[input.stakeTier];
  const nextPlayer: ArenaPlayerProfile = { ...player, coins: player.coins - tier.stake };
  let code = generateRoomCode(deps.random);
  while (world.roomsByCode.has(code)) code = generateRoomCode(deps.random);
  const room = assembleWaitingRoom(world, nextPlayer, input, {
    code,
    stake: tier.stake,
    nowMs: deps.clock.now(),
  });
  world.players.set(player.id, nextPlayer);
  world.roomsById.set(room.id, room);
  world.roomsByCode.set(room.code, room);
  return { room, player: nextPlayer };
}

export function opCancelRoom(world: InMemoryArenaWorld, roomId: string, token?: string | null) {
  const player = resolveArenaPlayer(world, token);
  const room = world.roomsById.get(roomId);
  if (!room) throw new ArenaTransportError('ROOM_NOT_FOUND');
  if (room.hostId !== player.id) throw new ArenaTransportError('FORBIDDEN');
  if (room.status !== 'waiting') throw new ArenaTransportError('ROOM_NOT_WAITING');
  const refunded: ArenaPlayerProfile = { ...player, coins: player.coins + room.stakeAmount };
  world.players.set(player.id, refunded);
  const cancelled: InternalRoom = {
    ...room,
    status: 'cancelled',
    stateVersion: room.stateVersion + 1,
  };
  world.roomsById.set(room.id, cancelled);
  world.roomsByCode.set(room.code, cancelled);
  return { room: cancelled, player: refunded };
}

export function opJoinRoom(
  world: InMemoryArenaWorld,
  code: string,
  token: string | null | undefined,
  clock: ClockPort,
) {
  const guest = resolveArenaPlayer(world, token);
  const room = world.roomsByCode.get(normalizeRoomCode(code));
  if (!room) throw new ArenaTransportError('ROOM_NOT_FOUND');
  if (room.status !== 'waiting') throw new ArenaTransportError('ROOM_NOT_AVAILABLE');
  if (room.hostId === guest.id) throw new ArenaTransportError('CANNOT_JOIN_OWN_ROOM');
  const check = canAffordArenaTier(
    room.stakeTier,
    guest.coins,
    guest.xp,
    Boolean(guest.isArenaUnlocked),
  );
  if (!check.allowed) throw new ArenaTransportError(mapAffordabilityErrorCode(check.reason));
  const nextGuest: ArenaPlayerProfile = { ...guest, coins: guest.coins - room.stakeAmount };
  world.players.set(guest.id, nextGuest);
  const nowMs = clock.now();
  const joined: InternalRoom = {
    ...room,
    status: 'ready',
    readyHost: false,
    readyGuest: false,
    guestId: guest.id,
    guestPseudo: guest.pseudo,
    guestAvatar: guest.avatarSeed,
    potAmount: room.stakeAmount * 2,
    turnDeadlineAt: null,
    guestLastSeenMs: nowMs,
    stateVersion: room.stateVersion + 1,
  };
  world.roomsById.set(joined.id, joined);
  world.roomsByCode.set(joined.code, joined);
  return { room: joined, player: nextGuest, serverNowMs: nowMs };
}
