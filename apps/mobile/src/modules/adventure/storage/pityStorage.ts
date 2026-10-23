import { z } from 'zod';
import type { StoragePort, VersionedStorage } from '../../../shared/storage/index.js';
import { createCapacitorStorage, createVersionedStorage } from '../../../shared/storage/index.js';

export const PITY_FAILURES_THRESHOLD = 3;
export const PITY_DEFENSE_MALUS = 0.15;
export const PITY_STORAGE_KEY = 'fourandsquare_pity_timer_v1';
export const PITY_SCHEMA_VERSION = 1;

export const pityDataSchema = z.object({
  consecutiveFailures: z.record(z.string(), z.number().int().nonnegative()),
});

export type PityData = z.infer<typeof pityDataSchema>;

const defaultPityData: PityData = {
  consecutiveFailures: {},
};

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeVersionedStorage: VersionedStorage<PityData> = buildStorage(activeStoragePort);
let cachedPityData: PityData = defaultPityData;

function buildStorage(port: StoragePort): VersionedStorage<PityData> {
  return createVersionedStorage<PityData>({
    key: PITY_STORAGE_KEY,
    storage: port,
    currentVersion: PITY_SCHEMA_VERSION,
    schema: pityDataSchema,
    defaultData: defaultPityData,
  });
}

export function setPityStoragePort(port: StoragePort): void {
  activeStoragePort = port;
  activeVersionedStorage = buildStorage(port);
  cachedPityData = defaultPityData;
}

export function getPityStorage(): VersionedStorage<PityData> {
  return activeVersionedStorage;
}

export async function loadPityData(): Promise<PityData> {
  const data = await activeVersionedStorage.load();
  cachedPityData = data;
  return data;
}

export function getConsecutiveFailures(levelId: string): number {
  return cachedPityData.consecutiveFailures[levelId] ?? 0;
}

export function shouldApplyDefenseMalus(levelId: string): boolean {
  return getConsecutiveFailures(levelId) >= PITY_FAILURES_THRESHOLD;
}

export function getPityDefenseMalus(levelId: string, hasAi: boolean): number {
  if (!hasAi) return 0;
  return shouldApplyDefenseMalus(levelId) ? PITY_DEFENSE_MALUS : 0;
}

export async function recordLevelFailure(levelId: string): Promise<number> {
  const current = getConsecutiveFailures(levelId);
  const nextCount = current + 1;
  const nextData: PityData = {
    consecutiveFailures: {
      ...cachedPityData.consecutiveFailures,
      [levelId]: nextCount,
    },
  };
  cachedPityData = nextData;
  await activeVersionedStorage.save(nextData);
  return nextCount;
}

export async function recordLevelVictory(levelId: string): Promise<void> {
  if (getConsecutiveFailures(levelId) === 0) return;
  const nextData: PityData = {
    consecutiveFailures: {
      ...cachedPityData.consecutiveFailures,
      [levelId]: 0,
    },
  };
  cachedPityData = nextData;
  await activeVersionedStorage.save(nextData);
}
