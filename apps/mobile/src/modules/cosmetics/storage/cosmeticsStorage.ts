import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { COSMETICS_SCHEMA_VERSION, COSMETICS_STORAGE_KEY } from '../config/cosmeticsConfig.js';
import {
  cosmeticsDataSchema,
  DEFAULT_COSMETICS_DATA,
  type CosmeticsData,
} from '../model/schema.js';

let activeStoragePort: StoragePort | null = null;

function getActiveStoragePort(): StoragePort {
  if (!activeStoragePort) {
    activeStoragePort = createCapacitorStorage();
  }
  return activeStoragePort;
}

export function setCosmeticsStoragePort(port: StoragePort): void {
  activeStoragePort = port;
}

export function getCosmeticsStorage(): VersionedStorage<CosmeticsData> {
  return createVersionedStorage<CosmeticsData>({
    key: COSMETICS_STORAGE_KEY,
    storage: getActiveStoragePort(),
    currentVersion: COSMETICS_SCHEMA_VERSION,
    schema: cosmeticsDataSchema,
    defaultData: DEFAULT_COSMETICS_DATA,
  });
}
