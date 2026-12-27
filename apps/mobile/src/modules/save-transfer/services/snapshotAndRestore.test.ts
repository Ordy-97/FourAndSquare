import { describe, expect, it, vi } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { ECONOMY_SCHEMA_VERSION, ECONOMY_STORAGE_KEY } from '../../economy/index.js';
import { SALON_STORAGE_KEY } from '../../salon/index.js';
import { TUTORIAL_STORAGE_KEY } from '../../../shared/tutorial/index.js';
import { applySaveTransferPacket } from './restoreService.js';
import { buildSaveTransferPacket } from './snapshotService.js';

describe('snapshotService & restoreService', () => {
  it('captures only transferable keys and excludes device-local keys', async () => {
    const storage = createMemoryStorage();
    await storage.setItem(
      ECONOMY_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        data: {
          xp: 100,
          coins: 200,
          lives: 5,
          lastLifeLostTimestamp: null,
          completedLevels: { '1': { stars: 3 } },
        },
      }),
    );
    await storage.setItem('fas_push_device_id', 'device-secret-uuid');
    await storage.setItem('pwa_install_dismissed', '1');
    await storage.setItem('analytics_opt_out', '1');
    await storage.setItem('fas_map_scroll_y', '420');

    const packet = await buildSaveTransferPacket(storage, '2026-12-01T12:00:00.000Z');
    expect(Object.keys(packet.entries)).toEqual([ECONOMY_STORAGE_KEY]);
    expect(packet.entries['fas_push_device_id']).toBeUndefined();
    expect(packet.entries['pwa_install_dismissed']).toBeUndefined();
    expect(packet.entries['analytics_opt_out']).toBeUndefined();
    expect(packet.entries['fas_map_scroll_y']).toBeUndefined();
  });

  it('migrates Economy v1 to v2 on restore and skips corrupted entries without blocking valid ones', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const targetStorage = createMemoryStorage();

    const packet = {
      formatVersion: 1 as const,
      createdAt: '2026-12-01T12:00:00.000Z',
      appVersion: '1.0.0',
      entries: {
        [ECONOMY_STORAGE_KEY]: {
          version: 1,
          data: {
            xp: 80,
            coins: 150,
            lives: 4,
            lastLifeLostTimestamp: null,
            completedLevels: { '1': { stars: 2 } },
          },
        },
        [TUTORIAL_STORAGE_KEY]: {
          version: 1,
          data: {
            completedStepIds: ['s1'],
            seenIntroKeys: ['level1'],
            firstLaunchDone: true,
          },
        },
        [SALON_STORAGE_KEY]: {
          version: 1,
          data: { gridSize: 999, matchType: 'broken' },
        },
        unknown_key: {
          version: 1,
          data: { foo: 'bar' },
        },
      },
    };

    const result = await applySaveTransferPacket(packet, targetStorage, { reloadStores: false });
    expect(result.restoredKeys).toEqual([ECONOMY_STORAGE_KEY, TUTORIAL_STORAGE_KEY]);
    expect(result.skippedKeys).toEqual([SALON_STORAGE_KEY, 'unknown_key']);
    expect(warnSpy).toHaveBeenCalled();

    const rawEconomy = JSON.parse((await targetStorage.getItem(ECONOMY_STORAGE_KEY)) ?? '{}');
    expect(rawEconomy.version).toBe(ECONOMY_SCHEMA_VERSION);
    expect(rawEconomy.version).toBe(4);
    expect(rawEconomy.data.coins).toBe(150);
    expect(rawEconomy.data.completedLevels['1']).toEqual({
      stars: 2,
      slots: { win: true, motif: true, challenge: false },
    });
    expect(rawEconomy.data.bonusInventory).toEqual({
      hint: 0,
      undo: 0,
      hourglass: 0,
      lock: 0,
      replay: 0,
    });
    expect(await targetStorage.getItem(SALON_STORAGE_KEY)).toBeNull();
    warnSpy.mockRestore();
  });
});
