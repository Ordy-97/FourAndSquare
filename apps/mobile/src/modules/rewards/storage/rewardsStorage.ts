import {
  createCapacitorStorage,
  createVersionedStorage,
  type MigrationStep,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { REWARDS_SCHEMA_VERSION, REWARDS_STORAGE_KEY } from '../config/index.js';
import { DEFAULT_REWARDS_DATA, rewardsDataSchema, type RewardsData } from '../model/index.js';

export const rewardsMigrations: readonly MigrationStep[] = [];

let activeStoragePort: StoragePort | null = null;
let activeVersionedOverride: VersionedStorage<RewardsData> | null = null;

function getActiveStoragePort(): StoragePort {
  if (!activeStoragePort) {
    activeStoragePort = createCapacitorStorage();
  }
  return activeStoragePort;
}

export function setRewardsStoragePort(storage: StoragePort): void {
  activeStoragePort = storage;
  activeVersionedOverride = null;
}

export function setRewardsVersionedStorage(storage: VersionedStorage<RewardsData>): void {
  activeVersionedOverride = storage;
}

export function getRewardsStorage(): VersionedStorage<RewardsData> {
  if (activeVersionedOverride) return activeVersionedOverride;
  return createVersionedStorage<RewardsData>({
    key: REWARDS_STORAGE_KEY,
    storage: getActiveStoragePort(),
    currentVersion: REWARDS_SCHEMA_VERSION,
    schema: rewardsDataSchema,
    defaultData: DEFAULT_REWARDS_DATA,
    migrations: rewardsMigrations,
  });
}

export function resetRewardsStoragePort(): void {
  activeStoragePort = null;
  activeVersionedOverride = null;
}
