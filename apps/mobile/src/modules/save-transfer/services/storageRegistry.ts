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
import { SAVE_TRANSFER_CONFIG, type TransferableStorageKey } from '../config/saveTransferConfig.js';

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

async function buildAdventureDescriptors(): Promise<
  Partial<Record<TransferableStorageKey, StorageDescriptor>>
> {
  const adventure = await import('../../adventure/index.js');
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

let cachedDescriptors: Readonly<Record<TransferableStorageKey, StorageDescriptor>> | null = null;

export async function getStorageDescriptor(key: string): Promise<StorageDescriptor | null> {
  if (!cachedDescriptors) {
    cachedDescriptors = {
      ...buildCoreDescriptors(),
      ...(await buildAdventureDescriptors()),
      ...buildAppDescriptors(),
    } as Record<TransferableStorageKey, StorageDescriptor>;
  }
  return key in cachedDescriptors ? cachedDescriptors[key as TransferableStorageKey] : null;
}

export async function reloadAllStoresAfterRestore(): Promise<void> {
  const { loadAdventureStats } = await import('../../adventure/index.js');
  await Promise.all([
    useEconomyStore.getState().load(),
    useSettingsStore.getState().load(),
    loadTutorialData(),
    loadTourData(),
    loadAdventureStats(),
    loadFeedbackState(),
  ]);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAVE_TRANSFER_CONFIG.restoredEventName));
  }
}
