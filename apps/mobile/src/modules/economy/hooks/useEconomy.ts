import { useEffect } from 'react';
import type { EconomyState } from '../model/index.js';
import { useEconomyStore } from '../store/index.js';

export function useEconomy(): EconomyState {
  const store = useEconomyStore();

  useEffect(() => {
    if (!store.isLoaded) {
      void store.load();
    }
  }, [store.isLoaded, store.load]);

  return store;
}
