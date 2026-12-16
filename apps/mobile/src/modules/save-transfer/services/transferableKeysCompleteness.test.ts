import { describe, expect, it } from 'vitest';
import { ADVENTURE_STORAGE_KEY, STATS_STORAGE_KEY } from '../../adventure/index.js';
import { ARENA_STORAGE_KEY } from '../../arena/index.js';
import { COSMETICS_STORAGE_KEY } from '../../cosmetics/index.js';
import { DAILY_SCHEMA_VERSION, DAILY_STORAGE_KEY } from '../../daily/index.js';
import { DISCOVERY_STORAGE_KEY } from '../../discovery/index.js';
import { ECONOMY_STORAGE_KEY } from '../../economy/index.js';
import { LEAGUE_STORAGE_KEY } from '../../league/index.js';
import { FEEDBACK_STORAGE_KEY } from '../../feedback/index.js';
import { MOTIFS_STORAGE_KEY } from '../../motifs/index.js';
import { SALON_STORAGE_KEY } from '../../salon/index.js';
import { SANCTUARY_STORAGE_KEY } from '../../sanctuary/index.js';
import { SETTINGS_STORAGE_KEY } from '../../settings/index.js';
import { TOUR_STORAGE_KEY } from '../../../shared/tour/index.js';
import { TUTORIAL_STORAGE_KEY } from '../../../shared/tutorial/index.js';
import { TRANSFERABLE_STORAGE_KEYS } from '../config/saveTransferConfig.js';
import { getStorageDescriptor } from './storageRegistry.js';

const EXPECTED_VERSIONED_KEYS = [
  ECONOMY_STORAGE_KEY,
  ADVENTURE_STORAGE_KEY,
  STATS_STORAGE_KEY,
  TUTORIAL_STORAGE_KEY,
  TOUR_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  SALON_STORAGE_KEY,
  FEEDBACK_STORAGE_KEY,
  ARENA_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  COSMETICS_STORAGE_KEY,
  MOTIFS_STORAGE_KEY,
  SANCTUARY_STORAGE_KEY,
  DISCOVERY_STORAGE_KEY,
  LEAGUE_STORAGE_KEY,
] as const;

describe('TRANSFERABLE_STORAGE_KEYS completeness (Lot 6)', () => {
  it('lists every versioned progression key including lots 1, 2, 3, 4 and 9', () => {
    const listed = new Set<string>(TRANSFERABLE_STORAGE_KEYS);
    for (const key of EXPECTED_VERSIONED_KEYS) {
      expect(listed.has(key), `Missing transferable key: ${key}`).toBe(true);
    }
    expect(TRANSFERABLE_STORAGE_KEYS.length).toBe(EXPECTED_VERSIONED_KEYS.length);
  });

  it('registers a valid storage descriptor for every transferable key and daily v2', async () => {
    for (const key of TRANSFERABLE_STORAGE_KEYS) {
      const descriptor = await getStorageDescriptor(key);
      expect(descriptor, `Missing descriptor for key: ${key}`).toBeDefined();
    }
    const dailyDescriptor = await getStorageDescriptor(DAILY_STORAGE_KEY);
    expect(dailyDescriptor?.currentVersion).toBe(DAILY_SCHEMA_VERSION);
    expect(dailyDescriptor?.currentVersion).toBe(2);
  });
});
