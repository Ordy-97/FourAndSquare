import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { DAILY_SCHEMA_VERSION, DAILY_STORAGE_KEY } from '../config/dailyConfig.js';
import { dailyMigrations } from '../model/migrations.js';
import {
  dailyStorageDataSchema,
  DEFAULT_DAILY_STORAGE_DATA,
  type DailyStorageData,
} from '../model/schema.js';

let activeStoragePort: StoragePort = createCapacitorStorage();
const listeners = new Set<(data: DailyStorageData) => void>();

export function setDailyStoragePort(port: StoragePort): void {
  activeStoragePort = port;
}

export function subscribeDailyStorage(listener: (data: DailyStorageData) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDailyStorage(): VersionedStorage<DailyStorageData> {
  const base = createVersionedStorage<DailyStorageData>({
    key: DAILY_STORAGE_KEY,
    storage: activeStoragePort,
    currentVersion: DAILY_SCHEMA_VERSION,
    schema: dailyStorageDataSchema,
    defaultData: DEFAULT_DAILY_STORAGE_DATA,
    migrations: dailyMigrations,
  });
  return {
    ...base,
    save: async (data) => {
      await base.save(data);
      for (const listener of listeners) listener(data);
    },
  };
}
