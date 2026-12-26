import { z } from 'zod';
import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { META_EVENTS_SCHEMA_VERSION, META_EVENTS_STORAGE_KEY } from '../config/adsConfig.js';
import type { MetaEventsHistory } from '../model/index.js';

export const metaEventsHistorySchema = z.object({
  tutorialCompletedSent: z.boolean().default(false),
  achievedLevelsSent: z.array(z.number().int().positive()).default([]),
});

export const DEFAULT_META_EVENTS_HISTORY: MetaEventsHistory = {
  tutorialCompletedSent: false,
  achievedLevelsSent: [],
};

let activePort: StoragePort = createCapacitorStorage();
let activeStorage: VersionedStorage<MetaEventsHistory> = buildStorage(activePort);

function buildStorage(port: StoragePort): VersionedStorage<MetaEventsHistory> {
  return createVersionedStorage<MetaEventsHistory>({
    key: META_EVENTS_STORAGE_KEY,
    storage: port,
    currentVersion: META_EVENTS_SCHEMA_VERSION,
    schema: metaEventsHistorySchema,
    defaultData: DEFAULT_META_EVENTS_HISTORY,
  });
}

export function getMetaEventsStorage(): VersionedStorage<MetaEventsHistory> {
  return activeStorage;
}

export function setMetaEventsStoragePort(port: StoragePort): void {
  activePort = port;
  activeStorage = buildStorage(port);
}

export function resetMetaEventsStoragePort(): void {
  setMetaEventsStoragePort(createCapacitorStorage());
}
