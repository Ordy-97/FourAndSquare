import {
  ARENA_STAKE_TIERS,
  computeArenaSettlement,
  type ArenaEndReason,
  type PlayerId,
} from '@fourandsquare/game-core';
import type {
  ArenaChatMessage,
  ArenaPlayerProfile,
  ArenaRoom,
  ArenaSerializedState,
} from '../model/index.js';
import { ArenaTransportError, type ArenaRoomSubscriptionCallbacks } from './arenaTransportPort.js';
import { getFriendlyMatchesToday, recordFriendlyMatchToday } from './inMemoryFriendlyQuota.js';
export {
  buildInitialSerializedState,
  pickTerrainOptFields,
  serializeGameState,
} from './inMemorySerializer.js';

export interface InternalRoom extends ArenaRoom {
  readonly processedMoveIds: readonly string[];
  readonly hostLastSeenMs: number | null;
  readonly guestLastSeenMs: number | null;
}

export interface InMemoryArenaWorld {
  readonly players: Map<string, ArenaPlayerProfile>;
  readonly tokenToPlayerId: Map<string, string>;
  readonly roomsByCode: Map<string, InternalRoom>;
  readonly roomsById: Map<string, InternalRoom>;
  readonly chatByRoomId: Map<string, ArenaChatMessage[]>;
  readonly listeners: Map<string, Set<ArenaRoomSubscriptionCallbacks>>;
  readonly friendlyMatchesByPlayerDay: Map<string, number>;
  idSeq: number;
}

export function createInMemoryWorld(): InMemoryArenaWorld {
  return {
    players: new Map(),
    tokenToPlayerId: new Map(),
    roomsByCode: new Map(),
    roomsById: new Map(),
    chatByRoomId: new Map(),
    listeners: new Map(),
    friendlyMatchesByPlayerDay: new Map(),
    idSeq: 1,
  };
}

export function resolveArenaPlayer(
  world: InMemoryArenaWorld,
  token?: string | null,
): ArenaPlayerProfile {
  if (!token) throw new ArenaTransportError('UNAUTHORIZED');
  const id = world.tokenToPlayerId.get(token);
  const player = id ? world.players.get(id) : undefined;
  if (!player) throw new ArenaTransportError('UNAUTHORIZED');
  return player;
}

export interface SettleInMemoryParams {
  readonly world: InMemoryArenaWorld;
  readonly room: InternalRoom;
  readonly winner: PlayerId | 'draw';
  readonly reason: ArenaEndReason;
  readonly nextState: ArenaSerializedState;
  readonly timeouts: Readonly<Record<PlayerId, number>>;
  readonly nowMs?: number;
}

function applyPayouts(
  world: InMemoryArenaWorld,
  room: InternalRoom,
  p1: [number, number],
  p2: [number, number],
) {
  for (const [pid, payout, xpGain] of [
    [room.hostId, p1[0], p1[1]],
    [room.guestId, p2[0], p2[1]],
  ] as const) {
    if (!pid) continue;
    const p = world.players.get(pid);
    if (p) world.players.set(p.id, { ...p, coins: p.coins + payout, xp: p.xp + xpGain });
  }
}

export function settleInMemoryRoom(params: SettleInMemoryParams): InternalRoom {
  const { world, room, winner, reason, nextState, timeouts } = params;
  if (room.status === 'finished') return room;
  const nowMs = params.nowMs ?? Date.now();
  const s = computeArenaSettlement({
    tierId: room.stakeTier,
    winner,
    scores: nextState.scores,
    reason,
    friendlyMatchesToday: getFriendlyMatchesToday(world, room, nowMs),
  });
  recordFriendlyMatchToday(world, room, nowMs);
  applyPayouts(
    world,
    room,
    [s.player1.coinsPayout, s.player1.xpGain],
    [s.player2.coinsPayout, s.player2.xpGain],
  );

  const finalized: InternalRoom = {
    ...room,
    status: 'finished',
    gameState: { ...nextState, isGameOver: true, endReason: reason, winner },
    activePlayer: nextState.activePlayer,
    movesCount: nextState.movesCount,
    consecutiveTimeouts: timeouts,
    turnDeadlineAt: null,
    disconnectedPlayer: null,
    disconnectDeadlineAt: null,
    endReason: reason,
    winner,
    settlement: s,
    stateVersion: room.stateVersion + 1,
  };
  world.roomsById.set(finalized.id, finalized);
  world.roomsByCode.set(finalized.code, finalized);
  return finalized;
}

export { ARENA_STAKE_TIERS };
