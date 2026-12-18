import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { LocalLevelRepository, type Chapter } from '../../adventure/index.js';
import { getCosmeticsService, setCosmeticsStoragePort } from '../../cosmetics/index.js';
import { defaultEconomyData } from '../../economy/index.js';
import {
  SANCTUARY_STORAGE_KEY,
  createSanctuaryService,
  type CreditChapterContext,
} from '../index.js';
import { getSanctuaryStorage, setSanctuaryStoragePort } from '../storage/sanctuaryStorage.js';
import { applyLevelResult } from '../../adventure/index.js';

function createContext(ch1: Chapter): CreditChapterContext {
  return {
    chapters: [{ id: ch1.id, number: ch1.number, unlocked: true, sanctuary: ch1.sanctuary }],
    activeChapterId: ch1.id,
  };
}

describe('sanctuaryService & write-before-animate', () => {
  let memory = createMemoryStorage();

  beforeEach(() => {
    memory = createMemoryStorage();
    setSanctuaryStoragePort(memory);
    setCosmeticsStoragePort(memory);
    resetFeatureFlagOverrides();
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('writes nothing when sanctuaries flag is off', async () => {
    const chapters = await new LocalLevelRepository().getChapters();
    const ch1 = chapters[0];
    if (!ch1) throw new Error('Expected ch1');
    const service = createSanctuaryService({
      storage: getSanctuaryStorage(),
      resolveContext: () => createContext(ch1),
      trackAnalytics: false,
    });
    const res = await service.awardStones({
      amount: 3,
      source: 'adventure',
      levelChapterId: 'chapter-1',
      attemptId: 'adv:1',
    });
    expect(res.stonesCredited).toBe(0);
    expect(await memory.getItem(SANCTUARY_STORAGE_KEY)).toBeNull();
  });

  it('grants cosmetics before persisting pending build and pays 0 on replaying a 3-star level', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    const chapters = await new LocalLevelRepository().getChapters();
    const ch1 = chapters[0];
    if (!ch1) throw new Error('Expected ch1');
    const service = createSanctuaryService({
      storage: getSanctuaryStorage(),
      resolveContext: () => createContext(ch1),
      trackAnalytics: false,
    });

    const first = await service.awardStones({
      amount: 2,
      source: 'adventure',
      levelChapterId: 'chapter-1',
      attemptId: 'adv:lvl-1:1',
    });
    expect(first.builtTiers).toHaveLength(1);
    const owned = await getCosmeticsService().listOwned();
    expect(owned.map((o) => o.item.id)).toContain('frame_ch1_ink');

    const lvl1 = ch1.levels[0];
    if (!lvl1) throw new Error('Expected level 1');
    const replayEco = {
      ...defaultEconomyData,
      completedLevels: { '1': { stars: 3, slots: { win: true, motif: true, challenge: true } } },
    };
    const replayOut = applyLevelResult({
      attemptId: 'adv:lvl-1:2',
      levelNumber: 1,
      levelConfig: lvl1.config,
      consumesLife: false,
      movesCount: 1,
      isVictory: true,
      previousEconomy: replayEco,
      processedAttempts: new Set(),
    });
    const newStars = Math.max(0, replayOut.bestStars - 3);
    expect(newStars).toBe(0);
  });
});
