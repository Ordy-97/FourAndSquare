import type { z } from 'zod';
import type { MigrationStep } from '../../../shared/storage/index.js';
import {
  TOUR_SCHEMA_VERSION,
  TOUR_STORAGE_KEY,
  tourStorageDataSchema,
} from '../../../shared/tour/index.js';
import {
  TUTORIAL_SCHEMA_VERSION,
  TUTORIAL_STORAGE_KEY,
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
} from '../../economy/index.js';
import {
  FEEDBACK_SCHEMA_VERSION,
  FEEDBACK_STORAGE_KEY,
  feedbackStateSchema,
} from '../../feedback/index.js';
import { SALON_STORAGE_KEY, SALON_STORAGE_VERSION, salonConfigSchema } from '../../salon/index.js';
import {
  SETTINGS_STORAGE_KEY,
  SETTINGS_STORAGE_VERSION,
  settingsSchema,
} from '../../settings/index.js';
import type { TransferableStorageKey } from '../config/saveTransferConfig.js';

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

export function buildStaticStorageDescriptors(): Partial<
  Record<TransferableStorageKey, StorageDescriptor>
> {
  return { ...buildCoreDescriptors(), ...buildAppDescriptors() };
}

async function buildRetentionDescriptors(): Promise<
  Partial<Record<TransferableStorageKey, StorageDescriptor>>
> {
  const [cosmetics, motifs, sanctuary, discovery] = await Promise.all([
    import('../../cosmetics/index.js'),
    import('../../motifs/index.js'),
    import('../../sanctuary/index.js'),
    import('../../discovery/index.js'),
  ]);
  return {
    [cosmetics.COSMETICS_STORAGE_KEY]: {
      key: cosmetics.COSMETICS_STORAGE_KEY,
      currentVersion: cosmetics.COSMETICS_SCHEMA_VERSION,
      schema: cosmetics.cosmeticsDataSchema,
    },
    [motifs.MOTIFS_STORAGE_KEY]: {
      key: motifs.MOTIFS_STORAGE_KEY,
      currentVersion: motifs.MOTIFS_SCHEMA_VERSION,
      schema: motifs.motifsDataSchema,
    },
    [sanctuary.SANCTUARY_STORAGE_KEY]: {
      key: sanctuary.SANCTUARY_STORAGE_KEY,
      currentVersion: sanctuary.SANCTUARY_SCHEMA_VERSION,
      schema: sanctuary.sanctuaryDataSchema,
    },
    [discovery.DISCOVERY_STORAGE_KEY]: {
      key: discovery.DISCOVERY_STORAGE_KEY,
      currentVersion: discovery.DISCOVERY_SCHEMA_VERSION,
      schema: discovery.discoveryDataSchema,
    },
  };
}

export async function buildDynamicStorageDescriptors(): Promise<
  Partial<Record<TransferableStorageKey, StorageDescriptor>>
> {
  const [adventure, daily, retention] = await Promise.all([
    import('../../adventure/index.js'),
    import('../../daily/index.js'),
    buildRetentionDescriptors(),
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
      migrations: daily.dailyMigrations,
    },
    ...retention,
  };
}
