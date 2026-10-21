import { useCallback, useEffect, useState } from 'react';
import type { Chapter } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { getAdventureStorage } from '../storage/adventureStorage.js';

export function useAdventureData(coins: number) {
  const [chapters, setChapters] = useState<readonly Chapter[]>([]);
  const [boughtChapters, setBoughtChapters] = useState<readonly string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    void Promise.all([getLevelRepository().getChapters(), getAdventureStorage().load()]).then(
      ([loadedChapters, adventureData]) => {
        if (!mounted) return;
        setChapters(loadedChapters);
        setBoughtChapters(adventureData.boughtChapters);
        setIsLoaded(true);
      },
    );
    return () => {
      mounted = false;
    };
  }, []);

  const buyChapter = useCallback(
    async (chapter: Chapter): Promise<boolean> => {
      const price = chapter.unlockRequirement?.coinsPrice ?? 0;
      if (coins < price) return false;
      const storage = getAdventureStorage();
      const current = await storage.load();
      if (!current.boughtChapters.includes(chapter.id)) {
        const next = [...current.boughtChapters, chapter.id];
        await storage.save({ ...current, boughtChapters: next });
        setBoughtChapters(next);
      }
      return true;
    },
    [coins],
  );

  return { chapters, boughtChapters, isLoaded, buyChapter };
}
