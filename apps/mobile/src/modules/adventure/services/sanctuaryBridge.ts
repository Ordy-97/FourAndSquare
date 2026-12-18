import { useEffect } from 'react';
import { calculateTotalStars, useEconomyStore, type LevelRecord } from '../../economy/index.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import {
  hasPendingChapterReserve,
  setSanctuaryChapterResolver,
  useSanctuaryStore,
  type CreditChapterContext,
  type SanctuaryChapterMeta,
} from '../../sanctuary/index.js';
import type { Chapter } from '../model/types.js';
import { getLevelRepository } from './levelRepository.js';
import { getActiveLevel, isChapterUnlocked } from './progression.js';
import { runSanctuaryCatchupMigration } from './sanctuaryCatchupMigration.js';
import { getAdventureStorage } from '../storage/adventureStorage.js';

export function buildCreditContext(params: {
  readonly chapters: readonly Chapter[];
  readonly boughtChapters: readonly string[];
  readonly completedLevels: Record<string, LevelRecord>;
}): CreditChapterContext {
  const { chapters, boughtChapters, completedLevels } = params;
  const totalStars = calculateTotalStars(completedLevels);

  const metas: SanctuaryChapterMeta[] = chapters.map((ch) => ({
    id: ch.id,
    number: ch.number,
    unlocked: isChapterUnlocked({
      starsTotal: totalStars,
      price: ch.unlockRequirement?.coinsPrice ?? 0,
      isBought: boughtChapters.includes(ch.id),
      starsRequired: ch.unlockRequirement?.starsRequired ?? undefined,
    }),
    sanctuary: ch.sanctuary,
  }));

  const unlockedSet = new Set(metas.filter((m) => m.unlocked).map((m) => m.id));
  const allLevels = chapters.flatMap((c) => c.levels);
  const activeLevel = getActiveLevel(allLevels, completedLevels, (id) => unlockedSet.has(id));
  return {
    chapters: metas,
    activeChapterId: activeLevel?.chapterId ?? chapters[0]?.id ?? null,
  };
}

export async function refreshSanctuaryChapterContext(): Promise<CreditChapterContext> {
  const [chapters, adventureData] = await Promise.all([
    getLevelRepository().getChapters(),
    getAdventureStorage().load(),
  ]);
  const eco = useEconomyStore.getState();
  const ctx = buildCreditContext({
    chapters,
    boughtChapters: adventureData.boughtChapters,
    completedLevels: eco.completedLevels,
  });
  setSanctuaryChapterResolver(() => ctx);
  return ctx;
}

export function useSyncSanctuaryContext(
  chapters: readonly Chapter[],
  boughtChapters: readonly string[],
  completedLevels: Record<string, LevelRecord>,
  isReady: boolean,
): void {
  const reserve = useSanctuaryStore((s) => s.reserve);
  const chapterReserves = useSanctuaryStore((s) => s.chapterReserves);
  const isLoaded = useSanctuaryStore((s) => s.isLoaded);

  useEffect(() => {
    if (!isReady || !isFeatureEnabled('sanctuaries')) return;
    const ctx = buildCreditContext({ chapters, boughtChapters, completedLevels });
    setSanctuaryChapterResolver(() => ctx);
    if (!isLoaded) {
      void runSanctuaryCatchupMigration().then(() => useSanctuaryStore.getState().load());
    } else if (hasPendingChapterReserve({ reserve, chapterReserves }, ctx)) {
      void useSanctuaryStore.getState().syncReserve(ctx);
    }
  }, [isReady, chapters, boughtChapters, completedLevels, reserve, chapterReserves, isLoaded]);
}
