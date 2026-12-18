import {
  ARENA_STAKE_TIERS,
  generateRoomCode,
  type ClockPort,
  type PlayerId,
  type RandomPort,
} from './inMemoryStateBridge.js';
import {
  buildInitialSerializedState,
  pickTerrainOptFields,
  type InMemoryArenaWorld,
  type InternalRoom,
} from './inMemoryWorld.js';
import { ArenaTransportError } from './arenaTransportPort.js';
import type { ArenaCreateRoomInput, ArenaPlayerProfile } from '../model/index.js';

export function resolvePlayerRole(room: InternalRoom, playerId: string): PlayerId {
  if (room.hostId === playerId) return 'player1';
  if (room.guestId === playerId) return 'player2';
  throw new ArenaTransportError('FORBIDDEN');
}

const REMATCH_RESET_FIELDS = {
  readyHost: true,
  readyGuest: true,
  stateVersion: 1,
  activePlayer: 'player1' as const,
  movesCount: 0,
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
};

function assembleRematchRoom(
  world: InMemoryArenaWorld,
  oldRoom: InternalRoom,
  players: { readonly newHost: ArenaPlayerProfile; readonly newGuest: ArenaPlayerProfile },
  meta: { readonly stake: number; readonly nowMs: number; readonly code: string },
): InternalRoom {
  const terrainMeta = pickTerrainOptFields(oldRoom);
  const cfg: ArenaCreateRoomInput = {
    stakeTier: oldRoom.stakeTier,
    gridSize: oldRoom.gridSize,
    ...terrainMeta,
    turnSeconds: oldRoom.turnSeconds,
    targetScore: oldRoom.targetScore,
  };
  return {
    id: `room-${world.idSeq++}`,
    code: meta.code,
    status: 'playing',
    stakeTier: oldRoom.stakeTier,
    stakeAmount: meta.stake,
    potAmount: meta.stake * 2,
    gridSize: oldRoom.gridSize,
    ...terrainMeta,
    turnSeconds: oldRoom.turnSeconds,
    targetScore: oldRoom.targetScore,
    hostId: players.newHost.id,
    guestId: players.newGuest.id,
    hostPseudo: players.newHost.pseudo,
    hostAvatar: players.newHost.avatarSeed,
    guestPseudo: players.newGuest.pseudo,
    guestAvatar: players.newGuest.avatarSeed,
    gameState: buildInitialSerializedState(cfg),
    turnDeadlineAt: new Date(meta.nowMs + oldRoom.turnSeconds * 1000).toISOString(),
    hostLastSeenMs: meta.nowMs,
    guestLastSeenMs: meta.nowMs,
    ...REMATCH_RESET_FIELDS,
  };
}

function assertRematchEligible(
  oldRoom: InternalRoom,
  newHost: ArenaPlayerProfile,
  newGuest: ArenaPlayerProfile,
  tier: (typeof ARENA_STAKE_TIERS)[keyof typeof ARENA_STAKE_TIERS],
) {
  if (oldRoom.stakeTier !== 'friendly' && (!newHost.isArenaUnlocked || !newGuest.isArenaUnlocked)) {
    throw new ArenaTransportError('ARENA_LOCKED');
  }
  if (newHost.xp < tier.minXp || newGuest.xp < tier.minXp) {
    throw new ArenaTransportError('INSUFFICIENT_XP');
  }
  if (newHost.coins < tier.stake || newGuest.coins < tier.stake) {
    throw new ArenaTransportError('INSUFFICIENT_COINS');
  }
}

function buildNextRematchRoom(
  world: InMemoryArenaWorld,
  oldRoom: InternalRoom,
  nowMs: number,
  random: RandomPort,
): InternalRoom {
  if (!oldRoom.guestId) throw new ArenaTransportError('ROOM_HAS_NO_GUEST');
  const tier = ARENA_STAKE_TIERS[oldRoom.stakeTier];
  const newHost = world.players.get(oldRoom.guestId);
  const newGuest = world.players.get(oldRoom.hostId);
  if (!newHost || !newGuest) throw new ArenaTransportError('PLAYER_NOT_FOUND');
  assertRematchEligible(oldRoom, newHost, newGuest, tier);
  world.players.set(newHost.id, { ...newHost, coins: newHost.coins - tier.stake });
  world.players.set(newGuest.id, { ...newGuest, coins: newGuest.coins - tier.stake });
  return assembleRematchRoom(
    world,
    oldRoom,
    { newHost, newGuest },
    { stake: tier.stake, nowMs, code: generateRoomCode(random) },
  );
}

export function executeInMemoryRematch(params: {
  readonly world: InMemoryArenaWorld;
  readonly room: InternalRoom;
  readonly playerId: string;
  readonly clock: ClockPort;
  readonly random: RandomPort;
}): InternalRoom {
  const { world, room, playerId, clock, random } = params;
  const role = resolvePlayerRole(room, playerId);
  if (room.status !== 'finished') throw new ArenaTransportError('ROOM_NOT_FINISHED');
  if (room.rematchRoomCode) return room;
  const hostReady = room.rematchHostReady || role === 'player1';
  const guestReady = room.rematchGuestReady || role === 'player2';
  if (!hostReady || !guestReady) {
    const waiting: InternalRoom = {
      ...room,
      rematchHostReady: hostReady,
      rematchGuestReady: guestReady,
      stateVersion: room.stateVersion + 1,
    };
    world.roomsById.set(waiting.id, waiting);
    world.roomsByCode.set(waiting.code, waiting);
    return waiting;
  }
  const nextRoom = buildNextRematchRoom(world, room, clock.now(), random);
  world.roomsById.set(nextRoom.id, nextRoom);
  world.roomsByCode.set(nextRoom.code, nextRoom);
  const markedOld: InternalRoom = {
    ...room,
    rematchHostReady: true,
    rematchGuestReady: true,
    rematchRoomCode: nextRoom.code,
    stateVersion: room.stateVersion + 1,
  };
  world.roomsById.set(markedOld.id, markedOld);
  world.roomsByCode.set(markedOld.code, markedOld);
  return markedOld;
}
