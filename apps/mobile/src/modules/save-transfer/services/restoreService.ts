import {
  createCapacitorStorage,
  createMemoryStorage,
  createVersionedStorage,
  type StoragePort,
} from '../../../shared/storage/index.js';
import { ECONOMY_STORAGE_KEY, defaultEconomyData, economyDataSchema } from '../../economy/index.js';
import { TRANSFERABLE_STORAGE_KEYS } from '../config/saveTransferConfig.js';
import {
  extractSaveSummary,
  type RestoreResult,
  type SaveEnvelope,
  type SaveSummary,
  type SaveTransferPacket,
} from '../model/index.js';
import {
  getStorageDescriptor,
  reloadAllStoresAfterRestore,
  type StorageDescriptor,
} from './storageRegistry.js';

const INVALID_MARKER = Symbol('invalid-entry');

export async function validateAndMigrateEntry(
  descriptor: StorageDescriptor,
  envelope: SaveEnvelope,
): Promise<unknown> {
  const mem = createMemoryStorage();
  await mem.setItem(descriptor.key, JSON.stringify(envelope));
  const loader = createVersionedStorage<unknown>({
    key: descriptor.key,
    storage: mem,
    currentVersion: descriptor.currentVersion,
    schema: descriptor.schema,
    defaultData: INVALID_MARKER,
    migrations: descriptor.migrations,
  });
  const loaded = await loader.load();
  return loaded === INVALID_MARKER ? null : loaded;
}

export async function extractPacketEconomySummary(
  packet: SaveTransferPacket,
): Promise<SaveSummary> {
  const envelope = packet.entries[ECONOMY_STORAGE_KEY];
  const descriptor = await getStorageDescriptor(ECONOMY_STORAGE_KEY);
  if (!envelope || !descriptor) {
    return extractSaveSummary(defaultEconomyData);
  }
  const migrated = await validateAndMigrateEntry(descriptor, envelope);
  const parsed = economyDataSchema.safeParse(migrated);
  return extractSaveSummary(parsed.success ? parsed.data : defaultEconomyData);
}

async function restoreSingleKey(
  key: string,
  envelope: SaveEnvelope,
  storagePort: StoragePort,
): Promise<boolean> {
  const descriptor = await getStorageDescriptor(key);
  if (!descriptor) return false;
  try {
    const validated = await validateAndMigrateEntry(descriptor, envelope);
    if (validated === null) {
      console.warn(`[save-transfer] Ignoring invalid entry for key "${key}"`);
      return false;
    }
    const writer = createVersionedStorage<unknown>({
      key: descriptor.key,
      storage: storagePort,
      currentVersion: descriptor.currentVersion,
      schema: descriptor.schema,
      defaultData: validated,
      migrations: descriptor.migrations,
    });
    await writer.save(validated);
    return true;
  } catch (err: unknown) {
    console.warn(`[save-transfer] Failed to restore key "${key}":`, err);
    return false;
  }
}

export async function applySaveTransferPacket(
  packet: SaveTransferPacket,
  storagePort: StoragePort = createCapacitorStorage(),
  options?: { readonly reloadStores?: boolean },
): Promise<RestoreResult> {
  const restoredKeys: string[] = [];
  const skippedKeys: string[] = [];

  for (const key of TRANSFERABLE_STORAGE_KEYS) {
    const envelope = packet.entries[key];
    if (!envelope) continue;
    const ok = await restoreSingleKey(key, envelope, storagePort);
    if (ok) restoredKeys.push(key);
    else skippedKeys.push(key);
  }

  for (const key of Object.keys(packet.entries)) {
    if (!(await getStorageDescriptor(key))) {
      skippedKeys.push(key);
    }
  }

  if (options?.reloadStores !== false) {
    await reloadAllStoresAfterRestore();
  }

  return { restoredKeys, skippedKeys };
}
