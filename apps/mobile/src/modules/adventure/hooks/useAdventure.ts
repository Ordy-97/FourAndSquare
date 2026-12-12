import { useCallback, useEffect, useState } from 'react';
import { getBoardAudio } from '../../board/index.js';
import { SHOP_UNLOCK_LEVEL, useEconomy } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { holdOverlaySlotIfFree, releaseOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import type { AdventureLevel } from '../model/types.js';
import { useAdventureData } from './useAdventureData.js';
import { useAdventureProgression } from './useAdventureProgression.js';

function useObjectiveOpener(markShopUnlocked: () => Promise<void>) {
  const [selectedLevel, setSelectedLevel] = useState<AdventureLevel | null>(null);
  const [isObjectiveOpen, setIsObjectiveOpen] = useState(false);

  useEffect(() => {
    if (isObjectiveOpen) return holdOverlaySlotIfFree('levelModal');
    releaseOverlaySlot('levelModal');
    return undefined;
  }, [isObjectiveOpen]);

  const openObjective = useCallback(
    (level: AdventureLevel) => {
      if (useSettingsStore.getState().soundEnabled) {
        getBoardAudio().play('levelClick');
      }
      if (level.number >= SHOP_UNLOCK_LEVEL) {
        void markShopUnlocked();
      }
      setSelectedLevel(level);
      setIsObjectiveOpen(true);
    },
    [markShopUnlocked],
  );

  return { selectedLevel, isObjectiveOpen, setIsObjectiveOpen, openObjective };
}

export function useAdventure() {
  const economy = useEconomy();
  const { totalStars, coins, completedLevels, lives, markShopUnlocked, isShopUnlocked } = economy;
  const { chapters, boughtChapters, isLoaded, buyChapter } = useAdventureData(coins);
  const selection = useObjectiveOpener(markShopUnlocked);

  const progression = useAdventureProgression({
    chapters,
    boughtChapters,
    totalStars,
    coins,
    completedLevels,
  });

  return {
    chapters,
    allLevels: progression.allLevels,
    activeLevel: progression.activeLevel,
    selectedLevel: selection.selectedLevel ?? progression.activeLevel,
    isObjectiveOpen: selection.isObjectiveOpen,
    setIsObjectiveOpen: selection.setIsObjectiveOpen,
    openObjective: selection.openObjective,
    isChapterUnlocked: progression.isChapterUnlocked,
    isLevelUnlocked: progression.isLevelUnlocked,
    isLastLevelCompleted: progression.isLastCompleted,
    isShopUnlocked,
    boughtChapters,
    buyChapter,
    isLoaded,
    totalStars,
    coins,
    lives,
    completedLevels,
  };
}
