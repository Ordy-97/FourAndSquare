import type { z } from 'zod';
import type { MigrationStep } from '../../../shared/storage/index.js';
import {
  TOUR_SCHEMA_VERSION,
  TOUR_STORAGE_KEY,
  loadTourData,
  tourStorageDataSchema,
} from '../../../shared/tour/index.js';
import {
  TUTORIAL_SCHEMA_VERSION,
  TUTORIAL_STORAGE_KEY,
  loadTutorialData,
  tutorialDataSchema,
} from '../../../shared/tutorial/index.js';
import {
  ARENA_STORAGE_KEY,
  ARENA_STORAGE_VERSION,
  arenaLocalSessionSchema,
} from '../../arena/index.js';
import {
  ECONOMY_SCHEMA_VERSION,
  ECONOMY_STORAGE_KEY,
  economyDataSchema,
  economyMigrations,
  useEconomyStore,
} from '../../economy/index.js';
import {
  FEEDBACK_SCHEMA_VERSION,
  FEEDBACK_STORAGE_KEY,
  feedbackStateSchema,
  loadFeedbackState,
} from '../../feedback/index.js';
import { SALON_STORAGE_KEY, SALON_STORAGE_VERSION, salonConfigSchema } from '../../salon/index.js';
import {
  SETTINGS_STORAGE_KEY,
  SETTINGS_STORAGE_VERSION,
  settingsSchema,
  useSettingsStore,
} from '../../settings/index.js';
import {
  SAVE_TRANSFER_CONFIG,
  TRANSFERABLE_STORAGE_KEYS,
  type TransferableStorageKey,
} from '../config/saveTransferConfig.js';

export interface StorageDescriptor {
  readonly key: TransferableStorageKey;
  readonly currentVersion: number;
  readonly schema: z.ZodTypeAny;
  readonly migrations?: readonly MigrationStep[];
}

function buildCoreDescriptors(): Partial<Record<TransferableStorageKey, StorageDescriptor>> {
  return {
    [ECONOMY_STORAGE_KEY]: {
      key: ECONOMY_STORAGE_KEY,
      currentVersion: ECONOMY_SCHEMA_VERSION,
      schema: economyDataSchema,
      migrations: economyMigrations,
    },
    [TUTORIAL_STORAGE_KEY]: {
      key: TUTORIAL_STORAGE_KEY,
      currentVersion: TUTORIAL_SCHEMA_VERSION,
      schema: tutorialDataSchema,
    },
    [TOUR_STORAGE_KEY]: {
      key: TOUR_STORAGE_KEY,
      currentVersion: TOUR_SCHEMA_VERSION,
      schema: tourStorageDataSchema,
    },
  };
}

async function buildDynamicDescriptors(): Promise<
  Partial<Record<TransferableStorageKey, StorageDescriptor>>
> {
  const [adventure, daily] = await Promise.all([
    import('../../adventure/index.js'),
    import('../../daily/index.js'),
  ]);
  return {
    [adventure.ADVENTURE_STORAGE_KEY]: {
      key: adventure.ADVENTURE_STORAGE_KEY,
      currentVersion: adventure.ADVENTURE_SCHEMA_VERSION,
      schema: adventure.adventureDataSchema,
    },
    [adventure.STATS_STORAGE_KEY]: {
      key: adventure.STATS_STORAGE_KEY,
      currentVersion: adventure.STATS_SCHEMA_VERSION,
      schema: adventure.adventureStatsSchema,
    },
    [daily.DAILY_STORAGE_KEY]: {
      key: daily.DAILY_STORAGE_KEY,
      currentVersion: daily.DAILY_SCHEMA_VERSION,
      schema: daily.dailyStorageDataSchema,
    },
  };
}

function buildAppDescriptors(): Partial<Record<TransferableStorageKey, StorageDescriptor>> {
  return {
    [SETTINGS_STORAGE_KEY]: {
      key: SETTINGS_STORAGE_KEY,
      currentVersion: SETTINGS_STORAGE_VERSION,
      schema: settingsSchema,
    },
    [SALON_STORAGE_KEY]: {
      key: SALON_STORAGE_KEY,
      currentVersion: SALON_STORAGE_VERSION,
      schema: salonConfigSchema,
    },
    [FEEDBACK_STORAGE_KEY]: {
      key: FEEDBACK_STORAGE_KEY,
      currentVersion: FEEDBACK_SCHEMA_VERSION,
      schema: feedbackStateSchema,
    },
    [ARENA_STORAGE_KEY]: {
      key: ARENA_STORAGE_KEY,
      currentVersion: ARENA_STORAGE_VERSION,
      schema: arenaLocalSessionSchema,
    },
  };
}

let cachedStatic: Partial<Record<TransferableStorageKey, StorageDescriptor>> | null = null;
let cachedAdventure: Partial<Record<TransferableStorageKey, StorageDescriptor>> | null = null;

function isTransferableKey(key: string): key is TransferableStorageKey {
  return (TRANSFERABLE_STORAGE_KEYS as readonly string[]).includes(key);
}

export async function getStorageDescriptor(key: string): Promise<StorageDescriptor | null> {
  if (!isTransferableKey(key)) return null;
  if (!cachedStatic) {
    cachedStatic = { ...buildCoreDescriptors(), ...buildAppDescriptors() };
  }
  const staticDesc = cachedStatic[key];
  if (staticDesc) return staticDesc;
  if (!cachedAdventure) {
    cachedAdventure = await buildDynamicDescriptors();
  }
  return cachedAdventure[key] ?? null;
}

export async function reloadAllStoresAfterRestore(): Promise<void> {
  const [{ loadAdventureStats }, { getDailyStorage }] = await Promise.all([
    import('../../adventure/index.js'),
    import('../../daily/index.js'),
  ]);
  await Promise.all([
    useEconomyStore.getState().load(),
    useSettingsStore.getState().load(),
    loadTutorialData(),
    loadTourData(),
    loadAdventureStats(),
    loadFeedbackState(),
    getDailyStorage().load(),
  ]);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAVE_TRANSFER_CONFIG.restoredEventName));
  }
}
