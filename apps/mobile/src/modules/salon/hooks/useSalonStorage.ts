import { useCallback, useEffect, useState } from 'react';
import { type SalonConfig } from '../model/index.js';
import { loadSalonConfig, resolveDefaultSalonConfig, saveSalonConfig } from '../storage/index.js';

export function useSalonStorage() {
  const [config, setConfigState] = useState<SalonConfig>(() => resolveDefaultSalonConfig());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void loadSalonConfig().then((loaded) => {
      if (active) {
        setConfigState(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateConfig = useCallback(async (nextConfig: SalonConfig) => {
    setConfigState(nextConfig);
    await saveSalonConfig(nextConfig);
  }, []);

  return { config, updateConfig, isLoaded };
}
