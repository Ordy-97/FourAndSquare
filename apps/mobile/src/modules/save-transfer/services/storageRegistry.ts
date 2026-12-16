import { loadTourData } from '../../../shared/tour/index.js';
import { loadTutorialData } from '../../../shared/tutorial/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { loadFeedbackState } from '../../feedback/index.js';
import { useSettingsStore } from '../../settings/index.js';
import {
  SAVE_TRANSFER_CONFIG,
  TRANSFERABLE_STORAGE_KEYS,
  type TransferableStorageKey,
} from '../config/saveTransferConfig.js';
import {
  buildDynamicStorageDescriptors,
  buildStaticStorageDescriptors,
  type StorageDescriptor,
} from './storageDescriptors.js';

export type { StorageDescriptor };

let cachedStatic: Partial<Record<TransferableStorageKey, StorageDescriptor>> | null = null;
let cachedDynamic: Partial<Record<TransferableStorageKey, StorageDescriptor>> | null = null;

function isTransferableKey(key: string): key is TransferableStorageKey {
  return (TRANSFERABLE_STORAGE_KEYS as readonly string[]).includes(key);
}

export async function getStorageDescriptor(key: string): Promise<StorageDescriptor | null> {
  if (!isTransferableKey(key)) return null;
  if (!cachedStatic) {
    cachedStatic = buildStaticStorageDescriptors();
  }
  const staticDesc = cachedStatic[key];
  if (staticDesc) return staticDesc;
  if (!cachedDynamic) {
    cachedDynamic = await buildDynamicStorageDescriptors();
  }
  return cachedDynamic[key] ?? null;
}

export async function reloadAllStoresAfterRestore(): Promise<void> {
  const [
    { loadAdventureStats },
    { getDailyStorage },
    { useSanctuaryStore },
    { useDiscoveryStore },
    { useLeagueStore },
  ] = await Promise.all([
    import('../../adventure/index.js'),
    import('../../daily/index.js'),
    import('../../sanctuary/index.js'),
    import('../../discovery/index.js'),
    import('../../league/index.js'),
  ]);
  await Promise.all([
    useEconomyStore.getState().load(),
    useSettingsStore.getState().load(),
    loadTutorialData(),
    loadTourData(),
    loadAdventureStats(),
    loadFeedbackState(),
    getDailyStorage().load(),
    useSanctuaryStore.getState().load(),
    useDiscoveryStore.getState().load(),
    useLeagueStore.getState().load(),
  ]);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAVE_TRANSFER_CONFIG.restoredEventName));
  }
}
