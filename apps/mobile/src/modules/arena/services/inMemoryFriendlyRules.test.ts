import { describe, expect, it } from 'vitest';
import { createInMemoryArenaTransport } from './inMemoryArenaAdapter.js';

function createMutableClock(startMs = Date.UTC(2026, 11, 5, 10, 0, 0)) {
  let now = startMs;
  return {
    now: () => now,
    advance: (ms: number) => {
      now += ms;
    },
  };
}

function createFixedRandom() {
  let idx = 0.05;
  return {
    next: () => {
      idx = (idx + 0.17) % 1;
      return idx;
    },
  };
}

async function playQuickFriendlyWin(
  api: ReturnType<typeof createInMemoryArenaTransport>,
  hostToken: string,
  guestToken: string,
) {
  const { room } = await api.createRoom(
    { stakeTier: 'friendly', gridSize: 5, turnSeconds: 15, targetScore: 3 },
    hostToken,
  );
  await api.joinRoom(room.code, guestToken);
  await api.setReady(room.id, hostToken);
  await api.setReady(room.id, guestToken);

  const moves: readonly (readonly [string, number, number])[] = [
    [hostToken, 0, 0],
    [guestToken, 4, 4],
    [hostToken, 1, 0],
    [guestToken, 3, 4],
    [hostToken, 0, 1],
    [guestToken, 4, 3],
    [hostToken, 1, 1],
  ];
  for (const [idx, step] of moves.entries()) {
    await api.submitMove(
      {
        roomId: room.id,
        clientMoveId: `m-${room.id}-${idx}`,
        move: { row: step[1], col: step[2] },
      },
      step[0],
    );
  }
  return api.abandonMatch(room.id, guestToken);
}

describe('inMemory friendly mode openness and daily XP cap', () => {
  it('allows level-1 players in friendly mode while blocking staked tiers until unlocked', async () => {
    const api = createInMemoryArenaTransport({
      clock: createMutableClock(),
      random: createFixedRandom(),
    });
    const p1 = await api.registerProfile({
      pseudo: 'Starter',
      avatarSeed: 'astra',
      localCoins: 0,
      localXp: 0,
      arenaUnlocked: false,
    });
    await expect(
      api.createRoom(
        { stakeTier: 'discovery', gridSize: 5, turnSeconds: 15, targetScore: 3 },
        p1.sessionToken,
      ),
    ).rejects.toThrow('ARENA_LOCKED');

    const friendly = await api.createRoom(
      { stakeTier: 'friendly', gridSize: 5, turnSeconds: 15, targetScore: 3 },
      p1.sessionToken,
    );
    expect(friendly.room.stakeTier).toBe('friendly');
    expect(friendly.room.stakeAmount).toBe(0);
  });

  it('caps friendly XP rewards to 5 finished matches per UTC day', async () => {
    const clock = createMutableClock();
    const api = createInMemoryArenaTransport({ clock, random: createFixedRandom() });
    const p1 = await api.registerProfile({
      pseudo: 'Host',
      avatarSeed: 'astra',
      localCoins: 0,
      localXp: 0,
      arenaUnlocked: false,
    });
    const p2 = await api.registerProfile({
      pseudo: 'Guest',
      avatarSeed: 'cobalt',
      localCoins: 0,
      localXp: 0,
      arenaUnlocked: false,
    });
    const t1 = p1.sessionToken ?? '';
    const t2 = p2.sessionToken ?? '';

    for (let i = 0; i < 5; i += 1) {
      const settled = await playQuickFriendlyWin(api, t1, t2);
      expect(settled.room.settlement?.player1.xpGain).toBe(10);
    }

    const sixth = await playQuickFriendlyWin(api, t1, t2);
    expect(sixth.room.settlement?.player1.xpGain).toBe(0);
    expect(sixth.room.settlement?.player2.xpGain).toBe(0);

    clock.advance(24 * 60 * 60 * 1000);
    const nextDay = await playQuickFriendlyWin(api, t1, t2);
    expect(nextDay.room.settlement?.player1.xpGain).toBe(10);
  });
});
