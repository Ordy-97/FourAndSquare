import {
  ARENA_WELCOME_CHEST_COINS,
  normalizeRoomCode,
  type ClockPort,
  type RandomPort,
} from '@fourandsquare/game-core';
import type { ArenaPlayerProfile } from '../model/index.js';
import { ArenaTransportError, type ArenaTransportPort } from './arenaTransportPort.js';
import { buildInMemoryMatchActions } from './inMemoryMatchActions.js';
import { opCancelRoom, opCreateRoom, opJoinRoom } from './inMemoryRoomOps.js';
import { createWorldSyncBridge } from './inMemorySyncBridge.js';
import {
  createInMemoryWorld,
  resolveArenaPlayer,
  type InMemoryArenaWorld,
} from './inMemoryWorld.js';

export interface InMemoryBridgeDeps {
  readonly world: InMemoryArenaWorld;
  readonly sync: ReturnType<typeof createWorldSyncBridge>;
  readonly clock: ClockPort;
  readonly random: RandomPort;
}

export function buildInMemoryProfileActions(
  d: InMemoryBridgeDeps,
): Pick<ArenaTransportPort, 'registerProfile' | 'getProfile' | 'syncWallet'> {
  return {
    async registerProfile(input) {
      d.sync.hydrate();
      const id = `player-${d.world.idSeq++}`;
      const token = `tok-${id}-${Math.floor(d.random.next() * 1e9)}`;
      const player: ArenaPlayerProfile = {
        id,
        authUserId: null,
        pseudo: input.pseudo.trim().slice(0, 20),
        avatarSeed: input.avatarSeed,
        coins: Math.max(0, Math.floor(input.localCoins)) + ARENA_WELCOME_CHEST_COINS,
        xp: Math.max(0, Math.floor(input.localXp)),
        rankPoints: 0,
        welcomeChestClaimed: true,
      };
      d.world.players.set(id, player);
      d.world.tokenToPlayerId.set(token, id);
      d.sync.persist();
      return { player, sessionToken: token, activeRoom: null, serverNowMs: d.clock.now() };
    },
    async getProfile(token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const activeRoom =
        Array.from(d.world.roomsById.values()).find(
          (r) =>
            (r.status === 'waiting' || r.status === 'playing') &&
            (r.hostId === player.id || r.guestId === player.id),
        ) ?? null;
      return { player, activeRoom, serverNowMs: d.clock.now() };
    },
    async syncWallet(input) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, input.sessionToken);
      const updated = {
        ...player,
        xp: Math.max(player.xp, Math.floor(input.localXp)),
        pseudo: input.pseudo?.trim() || player.pseudo,
        avatarSeed: input.avatarSeed || player.avatarSeed,
      };
      d.world.players.set(player.id, updated);
      d.sync.persist();
      return { player: updated, activeRoom: null, serverNowMs: d.clock.now() };
    },
  };
}

export function buildInMemoryLobbyActions(
  d: InMemoryBridgeDeps,
): Pick<ArenaTransportPort, 'previewRoom' | 'createRoom' | 'cancelRoom' | 'joinRoom' | 'getRoom'> {
  return {
    async previewRoom(code) {
      d.sync.hydrate();
      const r = d.world.roomsByCode.get(normalizeRoomCode(code));
      if (!r) throw new ArenaTransportError('ROOM_NOT_FOUND');
      return {
        preview: {
          code: r.code,
          status: r.status,
          stakeTier: r.stakeTier,
          stakeAmount: r.stakeAmount,
          potAmount: r.potAmount,
          gridSize: r.gridSize,
          turnSeconds: r.turnSeconds,
          targetScore: r.targetScore,
          hostPseudo: r.hostPseudo,
          hostAvatar: r.hostAvatar,
        },
        serverNowMs: d.clock.now(),
      };
    },
    async createRoom(input, token) {
      d.sync.hydrate();
      const res = opCreateRoom(d.world, input, token, { clock: d.clock, random: d.random });
      d.sync.persist(res.room.id);
      return { ...res, serverNowMs: d.clock.now() };
    },
    async cancelRoom(roomId, token) {
      d.sync.hydrate();
      const res = opCancelRoom(d.world, roomId, token);
      d.sync.persist(res.room.id);
      return { ...res, serverNowMs: d.clock.now() };
    },
    async joinRoom(code, token) {
      d.sync.hydrate();
      const res = opJoinRoom(d.world, code, token, d.clock);
      d.sync.persist(res.room.id);
      return res;
    },
    async getRoom(code, token) {
      d.sync.hydrate();
      const player = resolveArenaPlayer(d.world, token);
      const room = d.world.roomsByCode.get(normalizeRoomCode(code));
      if (!room) throw new ArenaTransportError('ROOM_NOT_FOUND');
      return {
        room,
        player,
        recentChat: d.world.chatByRoomId.get(room.id) ?? [],
        serverNowMs: d.clock.now(),
      };
    },
  };
}

export { buildInMemoryMatchActions, createInMemoryWorld, createWorldSyncBridge };
