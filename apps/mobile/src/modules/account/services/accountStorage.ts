import { createCapacitorStorage, createVersionedStorage } from '../../../shared/storage/index.js';
import { ACCOUNT_SCHEMA_VERSION, ACCOUNT_STORAGE_KEY } from '../config/accountConfig.js';
import { accountLocalStateSchema, defaultAccountLocalState } from '../model/schema.js';
import type { AccountLocalState } from '../model/types.js';

const accountStorage = createVersionedStorage<AccountLocalState>({
  key: ACCOUNT_STORAGE_KEY,
  storage: createCapacitorStorage(),
  currentVersion: ACCOUNT_SCHEMA_VERSION,
  schema: accountLocalStateSchema,
  defaultData: defaultAccountLocalState,
});

export async function loadAccountLocalState(): Promise<AccountLocalState> {
  return accountStorage.load();
}

export async function saveAccountLocalState(state: AccountLocalState): Promise<void> {
  await accountStorage.save(state);
}

export async function clearAccountLocalState(): Promise<void> {
  await accountStorage.save(defaultAccountLocalState);
}
