import { describe, expect, it } from 'vitest';
import { ARENA_RECONNECT_GRACE_SECONDS } from '@fourandsquare/game-core';
import { createInMemoryArenaTransport } from './inMemoryArenaAdapter.js';

function createTestClock(startMs = 1_700_000_000_000) {
  let current = startMs;
  return {
    now: () => current,
    advance: (ms: number) => {
      current += ms;
    },
  };
}

function createFixedRandom() {
  let idx = 0;
  return {
    next: () => {
      idx = (idx + 0.13) % 1;
      return idx;
    },
  };
}

describe('inMemoryArenaAdapter resilience (timeouts, disconnect grace, chat cooldown)', () => {
  it('enforces 3-timeout forfeit, 20s disconnect grace, and 3s quick-chat cooldown', async () => {
    const clock = createTestClock();
    const api = createInMemoryArenaTransport({ clock, random: createFixedRandom() });
    const p1 = await api.registerProfile({
      pseudo: 'P1',
      avatarSeed: 'astra',
      localCoins: 0,
      localXp: 800,
      arenaUnlocked: true,
    });
    const p2 = await api.registerProfile({
      pseudo: 'P2',
      avatarSeed: 'cobalt',
      localCoins: 0,
      localXp: 800,
      arenaUnlocked: true,
    });
    const { room } = await api.createRoom(
      { stakeTier: 'discovery', gridSize: 5, turnSeconds: 10, targetScore: 0 },
      p1.sessionToken,
    );
    await api.joinRoom(room.code, p2.sessionToken);
    await api.setReady(room.id, p1.sessionToken);
    await api.setReady(room.id, p2.sessionToken);

    await api.sendChat(room.id, 'hello', p1.sessionToken);
    await expect(api.sendChat(room.id, 'oops', p1.sessionToken)).rejects.toThrow('CHAT_COOLDOWN');
    clock.advance(3100);
    await expect(api.sendChat(room.id, 'oops', p1.sessionToken)).resolves.toBeTruthy();

    clock.advance(10_500);
    const t1 = await api.claimTimeout(room.id, p2.sessionToken);
    expect(t1.room.consecutiveTimeouts.player1).toBe(1);
    expect(t1.room.activePlayer).toBe('player2');

    await api.submitMove(
      { roomId: room.id, clientMoveId: 'p2-1', move: { row: 4, col: 4 } },
      p2.sessionToken,
    );
    clock.advance(10_500);
    const t2 = await api.claimTimeout(room.id, p2.sessionToken);
    expect(t2.room.consecutiveTimeouts.player1).toBe(2);

    await api.submitMove(
      { roomId: room.id, clientMoveId: 'p2-2', move: { row: 4, col: 3 } },
      p2.sessionToken,
    );
    clock.advance(10_500);
    const t3 = await api.claimTimeout(room.id, p2.sessionToken);
    expect(t3.room.status).toBe('finished');
    expect(t3.room.endReason).toBe('forfeitTimeout');
    expect(t3.room.winner).toBe('player2');

    const room2 = await api.createRoom(
      { stakeTier: 'friendly', gridSize: 5, turnSeconds: 20, targetScore: 0 },
      p1.sessionToken,
    );
    await api.joinRoom(room2.room.code, p2.sessionToken);
    await api.setReady(room2.room.id, p1.sessionToken);
    await api.setReady(room2.room.id, p2.sessionToken);
    clock.advance(13_000);
    const hb1 = await api.heartbeat(room2.room.id, p1.sessionToken);
    expect(hb1.room.disconnectedPlayer).toBe('player2');
    clock.advance(ARENA_RECONNECT_GRACE_SECONDS * 1000 + 500);
    const dcForfeit = await api.claimTimeout(room2.room.id, p1.sessionToken);
    expect(dcForfeit.room.status).toBe('finished');
    expect(dcForfeit.room.endReason).toBe('forfeitDisconnect');
    expect(dcForfeit.room.winner).toBe('player1');
  });
});
