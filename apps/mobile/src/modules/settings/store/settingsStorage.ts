import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  SETTINGS_STORAGE_VERSION,
  settingsSchema,
  type SettingsData,
} from '../model/index.js';

let activeStorage: VersionedStorage<SettingsData> = createVersionedStorage({
  key: SETTINGS_STORAGE_KEY,
  currentVersion: SETTINGS_STORAGE_VERSION,
  schema: settingsSchema,
  defaultData: DEFAULT_SETTINGS,
  storage: createCapacitorStorage(),
});

export function getSettingsStorage(): VersionedStorage<SettingsData> {
  return activeStorage;
}

export function setSettingsStoragePort(port: StoragePort): void {
  activeStorage = createVersionedStorage({
    key: SETTINGS_STORAGE_KEY,
    currentVersion: SETTINGS_STORAGE_VERSION,
    schema: settingsSchema,
    defaultData: DEFAULT_SETTINGS,
    storage: port,
  });
}
