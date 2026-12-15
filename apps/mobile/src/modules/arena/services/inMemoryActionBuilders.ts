import {
  ARENA_ONLINE_UNLOCK_XP,
  ARENA_WELCOME_CHEST_COINS,
  normalizeRoomCode,
  type ClockPort,
  type RandomPort,
} from '@fourandsquare/game-core';
import type { ArenaCreateRoomInput, ArenaPlayerProfile } from '../model/index.js';
import { ArenaTransportError, type ArenaTransportPort } from './arenaTransportPort.js';

type ArenaRegisterProfileInput = Parameters<ArenaTransportPort['registerProfile']>[0];
type ArenaSyncWalletInput = Parameters<ArenaTransportPort['syncWallet']>[0];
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

function registerProfileOp(d: InMemoryBridgeDeps, input: ArenaRegisterProfileInput) {
  d.sync.hydrate();
  const id = `player-${d.world.idSeq++}`;
  const token = `tok-${id}-${Math.floor(d.random.next() * 1e9)}`;
  const xp = Math.max(0, Math.floor(input.localXp));
  const player: ArenaPlayerProfile = {
    id,
    authUserId: null,
    pseudo: input.pseudo.trim().slice(0, 20),
    avatarSeed: input.avatarSeed,
    coins: Math.max(0, Math.floor(input.localCoins)) + ARENA_WELCOME_CHEST_COINS,
    xp,
    rankPoints: 0,
    welcomeChestClaimed: true,
    isArenaUnlocked: Boolean(input.arenaUnlocked) || xp >= ARENA_ONLINE_UNLOCK_XP,
  };
  d.world.players.set(id, player);
  d.world.tokenToPlayerId.set(token, id);
  d.sync.persist();
  return { player, sessionToken: token, activeRoom: null, serverNowMs: d.clock.now() };
}

function getProfileOp(d: InMemoryBridgeDeps, token?: string | null) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, token);
  const activeRoom =
    Array.from(d.world.roomsById.values()).find(
      (r) =>
        (r.status === 'waiting' || r.status === 'ready' || r.status === 'playing') &&
        (r.hostId === player.id || r.guestId === player.id),
    ) ?? null;
  return { player, activeRoom, serverNowMs: d.clock.now() };
}

function syncWalletOp(d: InMemoryBridgeDeps, input: ArenaSyncWalletInput) {
  d.sync.hydrate();
  const player = resolveArenaPlayer(d.world, input.sessionToken);
  const nextXp = Math.max(player.xp, Math.floor(input.localXp));
  const rawPseudo = typeof input.pseudo === 'string' ? input.pseudo.trim() : '';
  const pseudo = rawPseudo.length >= 2 ? rawPseudo.slice(0, 20) : player.pseudo;
  const updated: ArenaPlayerProfile = {
    ...player,
    xp: nextXp,
    isArenaUnlocked:
      Boolean(player.isArenaUnlocked) ||
      Boolean(input.arenaUnlocked) ||
      nextXp >= ARENA_ONLINE_UNLOCK_XP,
    pseudo,
    avatarSeed: input.avatarSeed || player.avatarSeed,
  };
  d.world.players.set(player.id, updated);
  d.sync.persist();
  return { player: updated, activeRoom: null, serverNowMs: d.clock.now() };
}

function previewRoomOp(d: InMemoryBridgeDeps, code: string) {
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
      ...(r.terrainId ? { terrainId: r.terrainId } : {}),
      ...(r.gridRows ? { gridRows: r.gridRows } : {}),
      ...(r.gridCols ? { gridCols: r.gridCols } : {}),
      ...(r.squareSizes ? { squareSizes: r.squareSizes } : {}),
      ...(r.minAppVersion ? { minAppVersion: r.minAppVersion } : {}),
      turnSeconds: r.turnSeconds,
      targetScore: r.targetScore,
      hostPseudo: r.hostPseudo,
      hostAvatar: r.hostAvatar,
    },
    serverNowMs: d.clock.now(),
  };
}

export function buildInMemoryProfileActions(
  d: InMemoryBridgeDeps,
): Pick<ArenaTransportPort, 'registerProfile' | 'getProfile' | 'syncWallet'> {
  return {
    registerProfile: async (input) => registerProfileOp(d, input),
    getProfile: async (token) => getProfileOp(d, token),
    syncWallet: async (input) => syncWalletOp(d, input),
  };
}

export function buildInMemoryLobbyActions(
  d: InMemoryBridgeDeps,
): Pick<ArenaTransportPort, 'previewRoom' | 'createRoom' | 'cancelRoom' | 'joinRoom' | 'getRoom'> {
  return {
    previewRoom: async (code) => previewRoomOp(d, code),
    createRoom: async (input: ArenaCreateRoomInput, token) => {
      d.sync.hydrate();
      const res = opCreateRoom(d.world, input, token, { clock: d.clock, random: d.random });
      d.sync.persist(res.room.id);
      return { ...res, serverNowMs: d.clock.now() };
    },
    cancelRoom: async (roomId, token) => {
      d.sync.hydrate();
      const res = opCancelRoom(d.world, roomId, token);
      d.sync.persist(res.room.id);
      return { ...res, serverNowMs: d.clock.now() };
    },
    joinRoom: async (code, token) => {
      d.sync.hydrate();
      const res = opJoinRoom(d.world, code, token, d.clock);
      d.sync.persist(res.room.id);
      return res;
    },
    getRoom: async (code, token) => {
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
