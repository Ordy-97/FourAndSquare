import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getEconomyStorage, type LevelRecord } from '../../economy/index.js';
import {
  getSanctuaryService,
  getSanctuaryStoragePort,
  SANCTUARY_CATCHUP_KEY,
  useSanctuaryStore,
} from '../../sanctuary/index.js';
import type { Chapter } from '../model/types.js';
import { getAdventureStorage } from '../storage/adventureStorage.js';
import { computeAdventureLevelStonesGain } from './adventureStoneReward.js';
import { getLevelRepository } from './levelRepository.js';
import { buildCreditContext } from './sanctuaryBridge.js';

let inflightCatchup: Promise<boolean> | null = null;

export function computeCatchupStonesByChapter(
  chapters: readonly Chapter[],
  completedLevels: Readonly<Record<string, LevelRecord>>,
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const ch of chapters) {
    let sum = 0;
    for (const lvl of ch.levels) {
      const rec = completedLevels[String(lvl.number)];
      if (rec && rec.stars > 0) {
        sum += computeAdventureLevelStonesGain({
          level: lvl,
          prevStars: 0,
          bestStars: rec.stars,
        });
      }
    }
    if (sum > 0) totals[ch.id] = sum;
  }
  return totals;
}

async function executeSanctuaryCatchupMigration(): Promise<boolean> {
  if (!isFeatureEnabled('sanctuaries')) return false;
  const port = getSanctuaryStoragePort();
  const alreadyMigrated = await port.getItem(SANCTUARY_CATCHUP_KEY);
  if (alreadyMigrated !== null) return false;

  const [chapters, economyData, adventureData] = await Promise.all([
    getLevelRepository().getChapters(),
    getEconomyStorage().load(),
    getAdventureStorage().load(),
  ]);
  const computedTotals = computeCatchupStonesByChapter(chapters, economyData.completedLevels);
  const ctx = buildCreditContext({
    chapters,
    boughtChapters: adventureData.boughtChapters,
    completedLevels: economyData.completedLevels,
  });
  const migrated = await getSanctuaryService().applyCatchupMigration({
    computedTotals,
    chapters: ctx.chapters,
  });
  if (migrated && useSanctuaryStore.getState().isLoaded) {
    await useSanctuaryStore.getState().load();
  }
  return migrated;
}

export function runSanctuaryCatchupMigration(): Promise<boolean> {
  if (!inflightCatchup) {
    inflightCatchup = executeSanctuaryCatchupMigration().finally(() => {
      inflightCatchup = null;
    });
  }
  return inflightCatchup;
}

export function resetSanctuaryCatchupForTest(): void {
  inflightCatchup = null;
}
