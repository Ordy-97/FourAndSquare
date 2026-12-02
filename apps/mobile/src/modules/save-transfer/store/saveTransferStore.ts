import { create } from 'zustand';
import { SAVE_TRANSFER_CONFIG } from '../config/saveTransferConfig.js';
import type { PendingMergeChoice, SaveTransferFailureReason } from '../model/index.js';

export interface SaveTransferToast {
  readonly severity: 'success' | 'info' | 'warning';
  readonly textKey: string;
}

export interface SaveTransferStoreState {
  readonly isRestoringUrl: boolean;
  readonly pendingMerge: PendingMergeChoice | null;
  readonly redeemSheetOpen: boolean;
  readonly generatedCode: string | null;
  readonly generatedExpiresAt: string | null;
  readonly isGenerating: boolean;
  readonly generateError: SaveTransferFailureReason | null;
  readonly storagePersisted: boolean | null;
  readonly planBDismissed: boolean;
  readonly toastMessage: SaveTransferToast | null;
  readonly setIsRestoringUrl: (value: boolean) => void;
  readonly setPendingMerge: (choice: PendingMergeChoice | null) => void;
  readonly setRedeemSheetOpen: (open: boolean) => void;
  readonly setGeneratedTransfer: (code: string | null, expiresAt: string | null) => void;
  readonly setIsGenerating: (value: boolean) => void;
  readonly setGenerateError: (reason: SaveTransferFailureReason | null) => void;
  readonly setStoragePersisted: (persisted: boolean | null) => void;
  readonly dismissPlanB: () => void;
  readonly setToastMessage: (toast: SaveTransferToast | null) => void;
  readonly resetForTests: () => void;
}

function readPlanBDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SAVE_TRANSFER_CONFIG.planBDismissedKey) === '1';
  } catch {
    return false;
  }
}

function createInitialData() {
  return {
    isRestoringUrl: false,
    pendingMerge: null as PendingMergeChoice | null,
    redeemSheetOpen: false,
    generatedCode: null as string | null,
    generatedExpiresAt: null as string | null,
    isGenerating: false,
    generateError: null as SaveTransferFailureReason | null,
    storagePersisted: null as boolean | null,
    planBDismissed: readPlanBDismissed(),
    toastMessage: null as SaveTransferToast | null,
  };
}

function createStoreActions(set: (partial: Partial<SaveTransferStoreState>) => void) {
  return {
    setIsRestoringUrl: (isRestoringUrl: boolean) => set({ isRestoringUrl }),
    setPendingMerge: (pendingMerge: PendingMergeChoice | null) => set({ pendingMerge }),
    setRedeemSheetOpen: (redeemSheetOpen: boolean) => set({ redeemSheetOpen }),
    setGeneratedTransfer: (generatedCode: string | null, generatedExpiresAt: string | null) =>
      set({ generatedCode, generatedExpiresAt, generateError: null }),
    setIsGenerating: (isGenerating: boolean) => set({ isGenerating }),
    setGenerateError: (generateError: SaveTransferFailureReason | null) => set({ generateError }),
    setStoragePersisted: (storagePersisted: boolean | null) => set({ storagePersisted }),
    dismissPlanB: () => {
      try {
        window.localStorage.setItem(SAVE_TRANSFER_CONFIG.planBDismissedKey, '1');
      } catch {
        // Ignore storage errors
      }
      set({ planBDismissed: true });
    },
    setToastMessage: (toastMessage: SaveTransferToast | null) => set({ toastMessage }),
    resetForTests: () => set(createInitialData()),
  };
}

export const useSaveTransferStore = create<SaveTransferStoreState>((set) => ({
  ...createInitialData(),
  ...createStoreActions(set),
}));
