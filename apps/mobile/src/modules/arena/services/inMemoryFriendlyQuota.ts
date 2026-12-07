import type { ArenaAffordabilityResult } from '@fourandsquare/game-core';
import type { ArenaRoom } from '../model/index.js';
import type { InMemoryArenaWorld } from './inMemoryWorld.js';

function utcDayKey(playerId: string, nowMs: number): string {
  const day = new Date(nowMs).toISOString().slice(0, 10);
  return `${playerId}:${day}`;
}

export function getFriendlyMatchesToday(world: InMemoryArenaWorld, room: ArenaRoom, nowMs: number) {
  return {
    player1: world.friendlyMatchesByPlayerDay.get(utcDayKey(room.hostId, nowMs)) ?? 0,
    player2: room.guestId
      ? (world.friendlyMatchesByPlayerDay.get(utcDayKey(room.guestId, nowMs)) ?? 0)
      : 0,
  };
}

export function recordFriendlyMatchToday(
  world: InMemoryArenaWorld,
  room: ArenaRoom,
  nowMs: number,
): void {
  if (room.stakeTier !== 'friendly') return;
  for (const pid of [room.hostId, room.guestId]) {
    if (!pid) continue;
    const key = utcDayKey(pid, nowMs);
    world.friendlyMatchesByPlayerDay.set(key, (world.friendlyMatchesByPlayerDay.get(key) ?? 0) + 1);
  }
}

export function mapAffordabilityErrorCode(reason: ArenaAffordabilityResult['reason']): string {
  if (reason === 'arena_locked') return 'ARENA_LOCKED';
  if (reason === 'insufficient_xp') return 'INSUFFICIENT_XP';
  return 'INSUFFICIENT_COINS';
}
