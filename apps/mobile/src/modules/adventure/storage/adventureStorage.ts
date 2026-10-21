import type { StoragePort, VersionedStorage } from '../../../shared/storage/index.js';
import { createCapacitorStorage, createVersionedStorage } from '../../../shared/storage/index.js';
import { ADVENTURE_SCHEMA_VERSION, ADVENTURE_STORAGE_KEY } from '../config/index.js';
import { adventureDataSchema } from '../model/schema.js';
import type { AdventureData } from '../model/types.js';

const defaultAdventureData: AdventureData = {
  boughtChapters: [],
};

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeVersionedStorage: VersionedStorage<AdventureData> = buildStorage(activeStoragePort);

function buildStorage(port: StoragePort): VersionedStorage<AdventureData> {
  return createVersionedStorage<AdventureData>({
    key: ADVENTURE_STORAGE_KEY,
    storage: port,
    currentVersion: ADVENTURE_SCHEMA_VERSION,
    schema: adventureDataSchema,
    defaultData: defaultAdventureData,
  });
}

export function setAdventureStoragePort(port: StoragePort): void {
  activeStoragePort = port;
  activeVersionedStorage = buildStorage(port);
}

export function getAdventureStorage(): VersionedStorage<AdventureData> {
  return activeVersionedStorage;
}
