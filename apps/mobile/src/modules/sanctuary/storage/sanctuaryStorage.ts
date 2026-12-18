import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { SANCTUARY_SCHEMA_VERSION, SANCTUARY_STORAGE_KEY } from '../config/sanctuaryConfig.js';
import {
  DEFAULT_SANCTUARY_DATA,
  sanctuaryDataSchema,
  type SanctuaryData,
} from '../model/schema.js';

let activeStoragePort: StoragePort | null = null;

function getActiveStoragePort(): StoragePort {
  if (!activeStoragePort) {
    activeStoragePort = createCapacitorStorage();
  }
  return activeStoragePort;
}

export function setSanctuaryStoragePort(port: StoragePort): void {
  activeStoragePort = port;
}

export function getSanctuaryStoragePort(): StoragePort {
  return getActiveStoragePort();
}

export function getSanctuaryStorage(): VersionedStorage<SanctuaryData> {
  return createVersionedStorage<SanctuaryData>({
    key: SANCTUARY_STORAGE_KEY,
    storage: getActiveStoragePort(),
    currentVersion: SANCTUARY_SCHEMA_VERSION,
    schema: sanctuaryDataSchema,
    defaultData: DEFAULT_SANCTUARY_DATA,
  });
}
