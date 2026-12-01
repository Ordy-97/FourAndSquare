import { useEffect } from 'react';
import {
  readRestoreCodeFromUrl,
  requestPersistentStorage,
  stripRestoreCodeFromUrl,
} from '../services/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import { redeemSaveTransferCode } from './useSaveTransferActions.js';

let bootstrapExecutedForCode: string | null = null;
let storagePersistRequested = false;

export function resetSaveTransferBootstrapForTests(): void {
  bootstrapExecutedForCode = null;
  storagePersistRequested = false;
}

async function runUrlRestore(code: string): Promise<void> {
  const store = useSaveTransferStore.getState();
  store.setIsRestoringUrl(true);
  try {
    await redeemSaveTransferCode(code, 'url');
  } catch {
    store.setToastMessage({ severity: 'warning', textKey: 'saveTransfer.toast.urlFailed' });
  } finally {
    stripRestoreCodeFromUrl();
    store.setIsRestoringUrl(false);
  }
}

export function useSaveTransferBootstrap(): void {
  useEffect(() => {
    if (!storagePersistRequested) {
      storagePersistRequested = true;
      void requestPersistentStorage().then((persisted) => {
        useSaveTransferStore.getState().setStoragePersisted(persisted);
      });
    }

    const code = readRestoreCodeFromUrl();
    if (!code || bootstrapExecutedForCode === code) return;
    bootstrapExecutedForCode = code;
    void runUrlRestore(code);
  }, []);
}
