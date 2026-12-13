import { useEffect } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { hasAnyDiscoveredMotif } from '../services/motifsState.js';
import { useMotifsStore } from '../store/motifsStore.js';

export function useMotifs() {
  const enabled = isFeatureEnabled('motifs');
  const data = useMotifsStore((s) => s.data);
  const isLoaded = useMotifsStore((s) => s.isLoaded);
  const load = useMotifsStore((s) => s.load);

  useEffect(() => {
    if (enabled && !isLoaded) {
      void load();
    }
  }, [enabled, isLoaded, load]);

  return {
    enabled,
    data,
    isLoaded,
    hasDiscoveredAny: enabled && hasAnyDiscoveredMotif(data),
  };
}
