import type { StoragePort, VersionedStorage } from '../../../shared/storage/index.js';
import { createCapacitorStorage, createVersionedStorage } from '../../../shared/storage/index.js';
import { ECONOMY_SCHEMA_VERSION, ECONOMY_STORAGE_KEY } from '../config/index.js';
import {
  defaultEconomyData,
  economyDataSchema,
  economyMigrations,
  type EconomyData,
} from '../model/index.js';

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeVersionedStorage: VersionedStorage<EconomyData> = buildStorage(activeStoragePort);

function buildStorage(port: StoragePort): VersionedStorage<EconomyData> {
  return createVersionedStorage<EconomyData>({
    key: ECONOMY_STORAGE_KEY,
    storage: port,
    currentVersion: ECONOMY_SCHEMA_VERSION,
    schema: economyDataSchema,
    defaultData: defaultEconomyData,
    migrations: economyMigrations,
  });
}

export function setEconomyStoragePort(port: StoragePort): void {
  activeStoragePort = port;
  activeVersionedStorage = buildStorage(port);
}

export function getEconomyStorage(): VersionedStorage<EconomyData> {
  return activeVersionedStorage;
}
