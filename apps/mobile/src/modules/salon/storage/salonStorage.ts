import { isFeatureEnabled } from '../../../shared/config/index.js';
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

export function resolveDefaultSalonConfig(): SalonConfig {
  if (!isFeatureEnabled('onlineTerrains')) return DEFAULT_SALON_CONFIG;
  return {
    ...DEFAULT_SALON_CONFIG,
    gridSize: 8,
    terrainId: 'grand',
    gridRows: 8,
    gridCols: 8,
  };
}

let activePort: StoragePort = createCapacitorStorage();
let activeStorage: VersionedStorage<SalonConfig> = createVersionedStorage({
  key: SALON_STORAGE_KEY,
  currentVersion: SALON_STORAGE_VERSION,
  schema: salonConfigSchema,
  migrations: salonMigrations,
  defaultData: DEFAULT_SALON_CONFIG,
  storage: activePort,
});

export function getSalonStorage(): VersionedStorage<SalonConfig> {
  return activeStorage;
}

export function setSalonStoragePort(port: StoragePort): void {
  activePort = port;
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
  const raw = await activePort.getItem(SALON_STORAGE_KEY);
  if (!raw) return resolveDefaultSalonConfig();
  return activeStorage.load();
}

export async function saveSalonConfig(config: SalonConfig): Promise<void> {
  await activeStorage.save(config);
}
