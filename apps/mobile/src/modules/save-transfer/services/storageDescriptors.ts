import type { TransferableStorageKey } from '../config/saveTransferConfig.js';
import {
  buildRetentionDescriptors,
  makeDescriptor,
  type StorageDescriptor,
} from './retentionDescriptors.js';
export type { StorageDescriptor };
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
import {
  SALON_STORAGE_KEY,
  SALON_STORAGE_VERSION,
  salonConfigSchema,
  salonMigrations,
} from '../../salon/index.js';
import {
  SETTINGS_STORAGE_KEY,
  SETTINGS_STORAGE_VERSION,
  settingsSchema,
} from '../../settings/index.js';
function buildCoreDescriptors(): Partial<Record<TransferableStorageKey, StorageDescriptor>> {
  return {
    [ECONOMY_STORAGE_KEY]: makeDescriptor(
      ECONOMY_STORAGE_KEY,
      ECONOMY_SCHEMA_VERSION,
      economyDataSchema,
      economyMigrations,
    ),
    [TUTORIAL_STORAGE_KEY]: makeDescriptor(
      TUTORIAL_STORAGE_KEY,
      TUTORIAL_SCHEMA_VERSION,
      tutorialDataSchema,
    ),
    [TOUR_STORAGE_KEY]: makeDescriptor(
      TOUR_STORAGE_KEY,
      TOUR_SCHEMA_VERSION,
      tourStorageDataSchema,
    ),
  };
}

function buildAppDescriptors(): Partial<Record<TransferableStorageKey, StorageDescriptor>> {
  return {
    [SETTINGS_STORAGE_KEY]: makeDescriptor(
      SETTINGS_STORAGE_KEY,
      SETTINGS_STORAGE_VERSION,
      settingsSchema,
    ),
    [SALON_STORAGE_KEY]: makeDescriptor(
      SALON_STORAGE_KEY,
      SALON_STORAGE_VERSION,
      salonConfigSchema,
      salonMigrations,
    ),
    [FEEDBACK_STORAGE_KEY]: makeDescriptor(
      FEEDBACK_STORAGE_KEY,
      FEEDBACK_SCHEMA_VERSION,
      feedbackStateSchema,
    ),
    [ARENA_STORAGE_KEY]: makeDescriptor(
      ARENA_STORAGE_KEY,
      ARENA_STORAGE_VERSION,
      arenaLocalSessionSchema,
    ),
  };
}

export function buildStaticStorageDescriptors(): Partial<
  Record<TransferableStorageKey, StorageDescriptor>
> {
  return { ...buildCoreDescriptors(), ...buildAppDescriptors() };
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
    [adventure.ADVENTURE_STORAGE_KEY]: makeDescriptor(
      adventure.ADVENTURE_STORAGE_KEY,
      adventure.ADVENTURE_SCHEMA_VERSION,
      adventure.adventureDataSchema,
    ),
    [adventure.STATS_STORAGE_KEY]: makeDescriptor(
      adventure.STATS_STORAGE_KEY,
      adventure.STATS_SCHEMA_VERSION,
      adventure.adventureStatsSchema,
    ),
    [daily.DAILY_STORAGE_KEY]: makeDescriptor(
      daily.DAILY_STORAGE_KEY,
      daily.DAILY_SCHEMA_VERSION,
      daily.dailyStorageDataSchema,
      daily.dailyMigrations,
    ),
    ...retention,
  };
}
