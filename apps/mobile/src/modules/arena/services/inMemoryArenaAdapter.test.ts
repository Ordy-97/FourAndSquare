import { describe, expect, it } from 'vitest';
import { ARENA_WELCOME_CHEST_COINS } from '@fourandsquare/game-core';
import { ArenaTransportError } from './arenaTransportPort.js';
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

describe('inMemoryArenaAdapter end-to-end rules, stakes, and resilience', () => {
  it('handles profile +400 chest, room creation escrow, cancellation refund, and join pot 2x', async () => {
    const clock = createTestClock();
    const api = createInMemoryArenaTransport({ clock, random: createFixedRandom() });

    const alice = await api.registerProfile({
      pseudo: 'Alice',
      avatarSeed: 'astra',
      localCoins: 100,
      localXp: 800,
      arenaUnlocked: true,
    });
    expect(alice.player.coins).toBe(100 + ARENA_WELCOME_CHEST_COINS);

    const bob = await api.registerProfile({
      pseudo: 'Bob',
      avatarSeed: 'cobalt',
      localCoins: 0,
      localXp: 800,
      arenaUnlocked: true,
    });
    expect(bob.player.coins).toBe(400);

    // Create classic room (200 coins) -> Alice drops 500 -> 300
    const created = await api.createRoom(
      { stakeTier: 'classic', gridSize: 5, turnSeconds: 15, targetScore: 3 },
      alice.sessionToken,
    );
    expect(created.room.status).toBe('waiting');
    expect(created.player?.coins).toBe(300);

    // Cancel refunds Alice back to 500
    const cancelled = await api.cancelRoom(created.room.id, alice.sessionToken);
    expect(cancelled.room.status).toBe('cancelled');
    expect(cancelled.player?.coins).toBe(500);

    // Create again and join by code
    const room2 = await api.createRoom(
      { stakeTier: 'classic', gridSize: 5, turnSeconds: 15, targetScore: 10 },
      alice.sessionToken,
    );
    const preview = await api.previewRoom(room2.room.code);
    expect(preview.preview.hostPseudo).toBe('Alice');
    expect(preview.preview.stakeAmount).toBe(200);

    // Cannot join own room
    await expect(api.joinRoom(room2.room.code, alice.sessionToken)).rejects.toThrow(
      ArenaTransportError,
    );

    const joined = await api.joinRoom(room2.room.code, bob.sessionToken);
    expect(joined.room.status).toBe('ready');
    expect(joined.room.turnDeadlineAt).toBeNull();
    expect(joined.room.potAmount).toBe(400);
    expect(joined.player?.coins).toBe(200);

    const ready1 = await api.setReady(room2.room.id, alice.sessionToken);
    expect(ready1.room.status).toBe('ready');
    expect(ready1.room.readyHost).toBe(true);
    expect(ready1.room.readyGuest).toBe(false);

    const ready2 = await api.setReady(room2.room.id, bob.sessionToken);
    expect(ready2.room.status).toBe('playing');
    expect(ready2.room.readyHost).toBe(true);
    expect(ready2.room.readyGuest).toBe(true);
    expect(ready2.room.turnDeadlineAt).toBeTruthy();
  });

  it('enforces Elite XP gate, insufficient coins, move idempotence, and full match + rematch', async () => {
    const clock = createTestClock();
    const api = createInMemoryArenaTransport({ clock, random: createFixedRandom() });

    const alice = await api.registerProfile({
      pseudo: 'Alice',
      avatarSeed: 'astra',
      localCoins: 1000,
      localXp: 900,
      arenaUnlocked: true,
    });
    const bob = await api.registerProfile({
      pseudo: 'Bob',
      avatarSeed: 'cobalt',
      localCoins: 1000,
      localXp: 1200,
      arenaUnlocked: true,
    });

    // Elite requires >= 1000 XP
    await expect(
      api.createRoom(
        { stakeTier: 'elite', gridSize: 5, turnSeconds: 15, targetScore: 3 },
        alice.sessionToken,
      ),
    ).rejects.toThrow('INSUFFICIENT_XP');

    const created = await api.createRoom(
      { stakeTier: 'discovery', gridSize: 5, turnSeconds: 15, targetScore: 3 },
      alice.sessionToken,
    );
    await api.joinRoom(created.room.code, bob.sessionToken);
    await api.setReady(created.room.id, alice.sessionToken);
    await api.setReady(created.room.id, bob.sessionToken);

    // Wrong turn rejected
    await expect(
      api.submitMove(
        { roomId: created.room.id, clientMoveId: 'bad-turn', move: { row: 0, col: 0 } },
        bob.sessionToken,
      ),
    ).rejects.toThrow('NOT_YOUR_TURN');

    // Idempotent move submission
    const m1 = await api.submitMove(
      { roomId: created.room.id, clientMoveId: 'm1', move: { row: 0, col: 0 } },
      alice.sessionToken,
    );
    const m1Dup = await api.submitMove(
      { roomId: created.room.id, clientMoveId: 'm1', move: { row: 0, col: 0 } },
      alice.sessionToken,
    );
    expect(m1Dup.room.stateVersion).toBe(m1.room.stateVersion);

    // Abandon by Bob awards pot (50 coins) to Alice
    const abandoned = await api.abandonMatch(created.room.id, bob.sessionToken);
    expect(abandoned.room.status).toBe('finished');
    expect(abandoned.room.winner).toBe('player1');
    expect(abandoned.room.settlement?.player1.coinsPayout).toBe(50);

    const aliceAfter = await api.getProfile(alice.sessionToken);
    expect(aliceAfter.player.coins).toBe(1400 - 25 + 50);

    // Rematch requires both players
    const rem1 = await api.requestRematch(created.room.id, alice.sessionToken);
    expect(rem1.room.rematchHostReady).toBe(true);
    expect(rem1.room.rematchRoomCode).toBeNull();

    const rem2 = await api.requestRematch(created.room.id, bob.sessionToken);
    expect(rem2.room.rematchRoomCode).toBeTruthy();

    // New rematch room swaps starter (Bob is now host / player1)
    const nextRoom = await api.getRoom(rem2.room.rematchRoomCode ?? '', bob.sessionToken);
    expect(nextRoom.room.status).toBe('playing');
    expect(nextRoom.room.hostId).toBe(bob.player.id);
    expect(nextRoom.room.guestId).toBe(alice.player.id);
  });
});
