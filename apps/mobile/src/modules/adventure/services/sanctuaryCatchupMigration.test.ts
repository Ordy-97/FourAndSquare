import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { getCosmeticsService, setCosmeticsStoragePort } from '../../cosmetics/index.js';
import {
  ECONOMY_SCHEMA_VERSION,
  ECONOMY_STORAGE_KEY,
  defaultEconomyData,
  setEconomyStoragePort,
} from '../../economy/index.js';
import {
  SANCTUARY_CATCHUP_KEY,
  getSanctuaryService,
  resetSanctuaryServiceForTest,
  setSanctuaryStoragePort,
  useSanctuaryStore,
} from '../../sanctuary/index.js';
import { setAdventureStoragePort } from '../storage/adventureStorage.js';
import { getLevelRepository } from './levelRepository.js';
import { buildCreditContext } from './sanctuaryBridge.js';
import {
  resetSanctuaryCatchupForTest,
  runSanctuaryCatchupMigration,
} from './sanctuaryCatchupMigration.js';

function makeCompletedUpTo(lastCompleted: number, stars: number) {
  const completed: Record<
    string,
    { stars: number; slots: { win: boolean; motif: boolean; challenge: boolean } }
  > = {};
  for (let n = 1; n <= lastCompleted; n += 1) {
    completed[String(n)] = {
      stars,
      slots: { win: stars >= 1, motif: stars >= 2, challenge: stars >= 3 },
    };
  }
  return completed;
}

describe('sanctuaryCatchupMigration — existing player catchup & idempotency', () => {
  let memory = createMemoryStorage();

  beforeEach(() => {
    memory = createMemoryStorage();
    setSanctuaryStoragePort(memory);
    setCosmeticsStoragePort(memory);
    setEconomyStoragePort(memory);
    setAdventureStoragePort(memory);
    resetSanctuaryServiceForTest();
    resetSanctuaryCatchupForTest();
    useSanctuaryStore.setState({
      progress: {},
      reserve: 0,
      chapterReserves: {},
      pendingBuilds: [],
      buildsWatched: 0,
      lastBuild: null,
      creditedAttemptIds: [],
      isLoaded: false,
      lastCreditSummary: null,
    });
    resetFeatureFlagOverrides();
    setFeatureFlagOverride('sanctuaries', true);
    setFeatureFlagOverride('cosmetics', true);
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetSanctuaryServiceForTest();
    resetSanctuaryCatchupForTest();
  });

  it('credits per-chapter reserves for level 31 (3★ everywhere), unlocks cosmetics, animates only active chapter, and never double-credits on replay', async () => {
    const ecoPayload = JSON.stringify({
      version: ECONOMY_SCHEMA_VERSION,
      data: {
        ...defaultEconomyData,
        xp: 3000,
        coins: 1500,
        completedLevels: makeCompletedUpTo(30, 3),
      },
    });
    await memory.setItem(ECONOMY_STORAGE_KEY, ecoPayload);

    const firstRun = await runSanctuaryCatchupMigration();
    expect(firstRun).toBe(true);
    expect(await memory.getItem(SANCTUARY_CATCHUP_KEY)).toBe('1');

    const loadedAfterMigration = await getSanctuaryService().load();
    expect(loadedAfterMigration.chapterReserves).toEqual({
      'chapter-1': 14,
      'chapter-2': 14,
      'chapter-3': 22,
      'chapter-4': 17,
    });

    // Replaying migration does nothing and causes zero double credit
    const replayRun = await runSanctuaryCatchupMigration();
    expect(replayRun).toBe(false);
    const loadedAfterReplay = await getSanctuaryService().load();
    expect(loadedAfterReplay.chapterReserves).toEqual({
      'chapter-1': 14,
      'chapter-2': 14,
      'chapter-3': 22,
      'chapter-4': 17,
    });

    // Open map: applyReserveCatchup chapter by chapter
    const chapters = await getLevelRepository().getChapters();
    const ctx = buildCreditContext({
      chapters,
      boughtChapters: [],
      completedLevels: makeCompletedUpTo(30, 3),
    });
    expect(ctx.activeChapterId).toBe('chapter-4');

    const syncRes = await getSanctuaryService().syncReserve(ctx);
    expect(syncRes.stonesCredited).toBe(67);
    expect(syncRes.nextState.chapterReserves).toEqual({});
    expect(syncRes.nextState.progress['chapter-1']).toEqual({ builtTiers: 4, stones: 0 });
    expect(syncRes.nextState.progress['chapter-2']).toEqual({ builtTiers: 4, stones: 0 });
    expect(syncRes.nextState.progress['chapter-3']).toEqual({ builtTiers: 4, stones: 0 });
    // Ch 4 costs: 3 + 5 + 6 + 8 (17 stones builds tiers 1..3 = 14, leaving 3 stones)
    expect(syncRes.nextState.progress['chapter-4']).toEqual({ builtTiers: 3, stones: 3 });

    // Only ONE build animation queued: the active chapter (chapter-4), previous chapters silent
    expect(syncRes.nextState.pendingBuilds).toHaveLength(1);
    expect(syncRes.nextState.pendingBuilds[0]).toMatchObject({
      chapterId: 'chapter-4',
      fromTier: 0,
      toTier: 3,
      stonesGained: 17,
    });

    // Cosmetics from previous silent chapters AND active chapter tiers are all unlocked
    const ownedIds = (await getCosmeticsService().listOwned()).map((o) => o.item.id);
    expect(ownedIds).toContain('frame_ch1_ink');
    expect(ownedIds).toContain('badge_ch1_observatoire');
    expect(ownedIds).toContain('acc_ch1_spyglass');
    expect(ownedIds).toContain('badge_ch2_forteresse');
    expect(ownedIds).toContain('badge_ch3_pont');
    expect(ownedIds).toContain('frame_ch4_amber');
    expect(ownedIds).toContain('grid_ch4_merchant');
    expect(ownedIds).toContain('title_ch4_master');
    expect(ownedIds).not.toContain('badge_ch4_halle');

    // Re-running migration even if key were deleted will not double-credit existing progress
    await memory.removeItem(SANCTUARY_CATCHUP_KEY);
    const recheck = await runSanctuaryCatchupMigration();
    expect(recheck).toBe(true);
    const finalState = await getSanctuaryService().load();
    expect(finalState.chapterReserves).toEqual({});
    expect(finalState.progress['chapter-1']).toEqual({ builtTiers: 4, stones: 0 });
    expect(finalState.progress['chapter-4']).toEqual({ builtTiers: 3, stones: 3 });
  });
});
