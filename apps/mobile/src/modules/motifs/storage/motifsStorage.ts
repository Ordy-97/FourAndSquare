import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { MOTIFS_SCHEMA_VERSION, MOTIFS_STORAGE_KEY } from '../config/motifsConfig.js';
import { DEFAULT_MOTIFS_DATA, motifsDataSchema, type MotifsData } from '../model/schema.js';

let activeStoragePort: StoragePort | null = null;

function getActiveStoragePort(): StoragePort {
  if (!activeStoragePort) {
    activeStoragePort = createCapacitorStorage();
  }
  return activeStoragePort;
}

export function setMotifsStoragePort(port: StoragePort): void {
  activeStoragePort = port;
}

export function getMotifsStorage(): VersionedStorage<MotifsData> {
  return createVersionedStorage<MotifsData>({
    key: MOTIFS_STORAGE_KEY,
    storage: getActiveStoragePort(),
    currentVersion: MOTIFS_SCHEMA_VERSION,
    schema: motifsDataSchema,
    defaultData: DEFAULT_MOTIFS_DATA,
  });
}
