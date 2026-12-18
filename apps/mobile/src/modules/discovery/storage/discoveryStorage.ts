import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import {
  createInitialDiscoveryData,
  DISCOVERY_SCHEMA_VERSION,
  DISCOVERY_STORAGE_KEY,
  discoveryDataSchema,
  type DiscoveryData,
} from '../model/schema.js';

let activeStoragePort: StoragePort | null = null;

function getActiveStoragePort(): StoragePort {
  if (!activeStoragePort) {
    activeStoragePort = createCapacitorStorage();
  }
  return activeStoragePort;
}

export function setDiscoveryStoragePort(port: StoragePort | null): void {
  activeStoragePort = port;
}

export function getDiscoveryStorage(): VersionedStorage<DiscoveryData> {
  return createVersionedStorage<DiscoveryData>({
    storage: getActiveStoragePort(),
    key: DISCOVERY_STORAGE_KEY,
    currentVersion: DISCOVERY_SCHEMA_VERSION,
    schema: discoveryDataSchema,
    defaultData: createInitialDiscoveryData(),
  });
}
