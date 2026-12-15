import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import {
  DEFAULT_SALON_CONFIG,
  SALON_STORAGE_KEY,
  SALON_STORAGE_VERSION,
  salonConfigSchema,
  salonMigrations,
  type SalonConfig,
} from '../model/index.js';

let activeStorage: VersionedStorage<SalonConfig> = createVersionedStorage({
  key: SALON_STORAGE_KEY,
  currentVersion: SALON_STORAGE_VERSION,
  schema: salonConfigSchema,
  migrations: salonMigrations,
  defaultData: DEFAULT_SALON_CONFIG,
  storage: createCapacitorStorage(),
});

export function getSalonStorage(): VersionedStorage<SalonConfig> {
  return activeStorage;
}

export function setSalonStoragePort(port: StoragePort): void {
  activeStorage = createVersionedStorage({
    key: SALON_STORAGE_KEY,
    currentVersion: SALON_STORAGE_VERSION,
    schema: salonConfigSchema,
    migrations: salonMigrations,
    defaultData: DEFAULT_SALON_CONFIG,
    storage: port,
  });
}

export async function loadSalonConfig(): Promise<SalonConfig> {
  return activeStorage.load();
}

export async function saveSalonConfig(config: SalonConfig): Promise<void> {
  await activeStorage.save(config);
}
