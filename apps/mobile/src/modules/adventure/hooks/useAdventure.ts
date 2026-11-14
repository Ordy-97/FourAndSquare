import { useCallback, useState } from 'react';
import { getBoardAudio } from '../../board/index.js';
import { useEconomy } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { AdventureLevel } from '../model/types.js';
import { useAdventureData } from './useAdventureData.js';
import { useAdventureProgression } from './useAdventureProgression.js';

export function useAdventure() {
  const { totalStars, coins, completedLevels, lives } = useEconomy();
  const { chapters, boughtChapters, isLoaded, buyChapter } = useAdventureData(coins);
  const [selectedLevel, setSelectedLevel] = useState<AdventureLevel | null>(null);
  const [isObjectiveOpen, setIsObjectiveOpen] = useState(false);

  const progression = useAdventureProgression({
    chapters,
    boughtChapters,
    totalStars,
    coins,
    completedLevels,
  });

  const openObjective = useCallback((level: AdventureLevel) => {
    if (useSettingsStore.getState().soundEnabled) {
      getBoardAudio().play('levelClick');
    }
    setSelectedLevel(level);
    setIsObjectiveOpen(true);
  }, []);

  return {
    chapters,
    allLevels: progression.allLevels,
    activeLevel: progression.activeLevel,
    selectedLevel: selectedLevel ?? progression.activeLevel,
    isObjectiveOpen,
    setIsObjectiveOpen,
    openObjective,
    isChapterUnlocked: progression.isChapterUnlocked,
    isLevelUnlocked: progression.isLevelUnlocked,
    isLastLevelCompleted: progression.isLastCompleted,
    buyChapter,
    isLoaded,
    totalStars,
    coins,
    lives,
    completedLevels,
  };
}
