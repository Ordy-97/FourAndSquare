import { useCallback, useEffect, useState } from 'react';
import type { Chapter } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { getAdventureStorage } from '../storage/adventureStorage.js';

function useAdventureLoadEffect(
  setChapters: (chapters: readonly Chapter[]) => void,
  setBoughtChapters: (bought: readonly string[]) => void,
  setIsLoaded: (loaded: boolean) => void,
): void {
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
    const handleRestored = () => {
      void getAdventureStorage()
        .load()
        .then((adventureData) => {
          if (mounted) setBoughtChapters(adventureData.boughtChapters);
        });
    };
    window.addEventListener('fas:save-restored', handleRestored);
    return () => {
      mounted = false;
      window.removeEventListener('fas:save-restored', handleRestored);
    };
  }, [setChapters, setBoughtChapters, setIsLoaded]);
}

export function useAdventureData(coins: number) {
  const [chapters, setChapters] = useState<readonly Chapter[]>([]);
  const [boughtChapters, setBoughtChapters] = useState<readonly string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useAdventureLoadEffect(setChapters, setBoughtChapters, setIsLoaded);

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
