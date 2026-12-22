import { describe, expect, it } from 'vitest';
import {
  isTerrainClientSupported,
  MIN_APP_VERSION_ONLINE_TERRAINS,
} from '@fourandsquare/game-core';
import { createInMemoryArenaTransport } from './inMemoryArenaAdapter.js';

describe('In-memory Arena online terrains & compatibility', () => {
  it('supports geant 9x9 2x2 max friendly rooms and ignores 3x3 squares in scoring', async () => {
    const api = createInMemoryArenaTransport({ clock: { now: () => 1_700_000_000_000 } });
    const host = await api.registerProfile({
      pseudo: 'HoteGeant',
      avatarSeed: 'astra',
      localCoins: 500,
      localXp: 0,
    });
    const guest = await api.registerProfile({
      pseudo: 'InviteGeant',
      avatarSeed: 'cobalt',
      localCoins: 500,
      localXp: 0,
    });
    const created = await api.createRoom(
      {
        stakeTier: 'friendly',
        terrainId: 'geant',
        gridSize: 9,
        gridRows: 9,
        gridCols: 9,
        squareSizes: { max: 2 },
        turnSeconds: 15,
        targetScore: 0,
      },
      host.sessionToken,
    );
    expect(created.room.terrainId).toBe('geant');
    expect(created.room.gameState.cells.length).toBe(9);
    expect(created.room.gameState.cells[0]?.length).toBe(9);

    const preview = await api.previewRoom(created.room.code);
    expect(preview.preview.terrainId).toBe('geant');
    expect(preview.preview.minAppVersion).toBe(MIN_APP_VERSION_ONLINE_TERRAINS);

    await api.joinRoom(created.room.code, guest.sessionToken);
    await api.setReady(created.room.id, host.sessionToken);
    await api.setReady(created.room.id, guest.sessionToken);

    // Build a 3x3 square (0,0)-(3,3) -> should NOT award points or keep turn on geant (max 2x2)
    await api.submitMove(
      { roomId: created.room.id, clientMoveId: 'm1', move: { row: 0, col: 0 } },
      host.sessionToken,
    );
    await api.submitMove(
      { roomId: created.room.id, clientMoveId: 'm2', move: { row: 0, col: 3 } },
      guest.sessionToken,
    );
    await api.submitMove(
      { roomId: created.room.id, clientMoveId: 'm3', move: { row: 3, col: 0 } },
      host.sessionToken,
    );
    const res = await api.submitMove(
      { roomId: created.room.id, clientMoveId: 'm4', move: { row: 3, col: 3 } },
      guest.sessionToken,
    );
    expect(res.room.gameState.scores).toEqual({ player1: 0, player2: 0 });
  });

  it('rejects custom terrain on staked arena tiers and detects outdated client versions', async () => {
    const api = createInMemoryArenaTransport();
    const host = await api.registerProfile({
      pseudo: 'HoteMise',
      avatarSeed: 'astra',
      localCoins: 500,
      localXp: 3000,
      arenaUnlocked: true,
    });
    await expect(
      api.createRoom(
        {
          stakeTier: 'classic',
          terrainId: 'custom',
          gridSize: 6,
          gridRows: 8,
          gridCols: 5,
          turnSeconds: 15,
          targetScore: 5,
        },
        host.sessionToken,
      ),
    ).rejects.toMatchObject({ code: 'INVALID_TERRAIN' });

    expect(isTerrainClientSupported(MIN_APP_VERSION_ONLINE_TERRAINS, '0.1.0')).toBe(false);
    expect(isTerrainClientSupported(MIN_APP_VERSION_ONLINE_TERRAINS, '0.1.1')).toBe(true);
  });

  it('propagates staked Arena geant terrain through create, preview, join, play, and rematch', async () => {
    const api = createInMemoryArenaTransport();
    const host = await api.registerProfile({
      pseudo: 'ArenaHost',
      avatarSeed: 'astra',
      localCoins: 500,
      localXp: 3000,
      arenaUnlocked: true,
    });
    const guest = await api.registerProfile({
      pseudo: 'ArenaGuest',
      avatarSeed: 'cobalt',
      localCoins: 500,
      localXp: 3000,
      arenaUnlocked: true,
    });
    const created = await api.createRoom(
      {
        stakeTier: 'classic',
        terrainId: 'geant',
        gridSize: 9,
        gridRows: 9,
        gridCols: 9,
        squareSizes: { max: 2 },
        turnSeconds: 15,
        targetScore: 0,
      },
      host.sessionToken,
    );
    expect(created.room.terrainId).toBe('geant');
    expect(created.room.gridRows).toBe(9);
    expect(created.room.gridCols).toBe(9);
    expect(created.room.squareSizes).toEqual({ max: 2 });

    const preview = await api.previewRoom(created.room.code);
    expect(preview.preview.terrainId).toBe('geant');
    expect(preview.preview.squareSizes).toEqual({ max: 2 });

    await api.joinRoom(created.room.code, guest.sessionToken);
    await api.setReady(created.room.id, host.sessionToken);
    await api.setReady(created.room.id, guest.sessionToken);
    const abandoned = await api.abandonMatch(created.room.id, guest.sessionToken);
    expect(abandoned.room.status).toBe('finished');

    await api.requestRematch(created.room.id, host.sessionToken);
    const rematchRes = await api.requestRematch(created.room.id, guest.sessionToken);
    const rematchRoom = await api.getRoom(rematchRes.room.rematchRoomCode ?? '', host.sessionToken);
    expect(rematchRoom.room.terrainId).toBe('geant');
    expect(rematchRoom.room.gridRows).toBe(9);
    expect(rematchRoom.room.gridCols).toBe(9);
    expect(rematchRoom.room.squareSizes).toEqual({ max: 2 });
  });
});
