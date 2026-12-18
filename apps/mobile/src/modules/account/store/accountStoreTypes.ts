import type {
  AccountAuthStatus,
  AccountLocalState,
  AccountReminderTrigger,
  AccountSessionSnapshot,
  CloudSaveConflict,
} from '../model/types.js';
import type { AccountPort } from '../services/accountPort.js';

export interface AccountStoreState {
  readonly status: AccountAuthStatus;
  readonly session: AccountSessionSnapshot | null;
  readonly localState: AccountLocalState;
  readonly syncing: boolean;
  readonly conflict: CloudSaveConflict | null;
  readonly activeReminder: AccountReminderTrigger | null;
  readonly shieldJustLinked: boolean;
  readonly feedbackKey: string | null;
  bootstrap: (port?: AccountPort) => Promise<void>;
  syncNow: () => Promise<boolean>;
  linkWithGoogle: () => Promise<boolean>;
  signInExistingGoogle: () => Promise<boolean>;
  signOutAndReset: () => Promise<void>;
  resolveConflict: (choice: 'local' | 'remote') => Promise<void>;
  triggerReminder: (trigger: AccountReminderTrigger) => boolean;
  dismissReminder: () => Promise<void>;
  clearFeedback: () => void;
}

export type StoreSet = (p: Partial<AccountStoreState>) => void;
export type StoreGet = () => AccountStoreState;
