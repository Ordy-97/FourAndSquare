import { useEffect } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useSanctuaryStore } from '../store/sanctuaryStore.js';

export function useSanctuary() {
  const progress = useSanctuaryStore((s) => s.progress);
  const reserve = useSanctuaryStore((s) => s.reserve);
  const pendingBuilds = useSanctuaryStore((s) => s.pendingBuilds);
  const buildsWatched = useSanctuaryStore((s) => s.buildsWatched);
  const lastBuild = useSanctuaryStore((s) => s.lastBuild);
  const isLoaded = useSanctuaryStore((s) => s.isLoaded);
  const load = useSanctuaryStore((s) => s.load);

  useEffect(() => {
    if (!isLoaded && isFeatureEnabled('sanctuaries')) {
      void load();
    }
  }, [isLoaded, load]);

  return { progress, reserve, pendingBuilds, buildsWatched, lastBuild, isLoaded };
}
