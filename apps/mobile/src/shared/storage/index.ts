export type {
  StoragePort,
  MigrationStep,
  VersionedStorageOptions,
  VersionedStorage,
} from './types.js';

export { createCapacitorStorage } from './adapters/capacitorStorage.js';
export { createMemoryStorage } from './adapters/memoryStorage.js';
export { createVersionedStorage } from './versionedStorage.js';
export {
  MAX_CREDITED_ATTEMPT_IDS,
  hasClaimedAttempt,
  recordClaimedAttempt,
  persistBeforeAnimate,
} from './attemptClaim.js';
