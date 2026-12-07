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
import {
  buildInitialSerializedState,
  resolveArenaPlayer,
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

function assembleWaitingRoom(
  world: InMemoryArenaWorld,
  player: ArenaPlayerProfile,
  input: ArenaCreateRoomInput,
  meta: { readonly code: string; readonly stake: number; readonly nowMs: number },
): InternalRoom {
  return {
    id: `room-${world.idSeq++}`,
    code: meta.code,
    stakeTier: input.stakeTier,
    stakeAmount: meta.stake,
    potAmount: meta.stake,
    gridSize: input.gridSize,
    turnSeconds: input.turnSeconds,
    targetScore: input.targetScore,
    hostId: player.id,
    hostPseudo: player.pseudo,
    hostAvatar: player.avatarSeed,
    gameState: buildInitialSerializedState(input),
    hostLastSeenMs: meta.nowMs,
    ...WAITING_ROOM_DEFAULTS,
  };
}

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
  world.players.set(player.id, nextPlayer);
  let code = generateRoomCode(deps.random);
  while (world.roomsByCode.has(code)) code = generateRoomCode(deps.random);
  const room = assembleWaitingRoom(world, nextPlayer, input, {
    code,
    stake: tier.stake,
    nowMs: deps.clock.now(),
  });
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
