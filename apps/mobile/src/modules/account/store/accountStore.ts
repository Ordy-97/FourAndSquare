import { create } from 'zustand';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { recordSessionPrompt } from '../../../shared/lib/sessionPromptArbiter.js';
import { defaultAccountLocalState } from '../model/schema.js';
import type { AccountReminderTrigger } from '../model/types.js';
import type { AccountPort } from '../services/accountPort.js';
import { trackAccountEvent } from '../services/accountBootstrap.js';
import {
  canShowAccountReminder,
  recordReminderDismissal,
} from '../services/accountReminderPolicy.js';
import { buildLocalCloudSaveSummary } from '../services/cloudSaveSummary.js';
import { saveAccountLocalState } from '../services/accountStorage.js';
import { supabaseAccountAdapter } from '../services/supabaseAccountAdapter.js';
import { wipeTransferableLocalStorage } from './accountStoreActions.js';
import {
  getActiveAccountPort,
  runBootstrap,
  runLinkGoogle,
  runResolveConflict,
  runSignInExisting,
  runSyncNow,
  type AccountStoreState,
  type StoreGet,
  type StoreSet,
} from './accountStoreRunners.js';

async function runSignOutAndReset(set: StoreSet, get: StoreGet): Promise<void> {
  await getActiveAccountPort().signOut();
  await wipeTransferableLocalStorage();
  set({
    session: null,
    status: 'idle',
    localState: defaultAccountLocalState,
    conflict: null,
    feedbackKey: 'account.feedback.signedOut',
  });
  await get().bootstrap(getActiveAccountPort());
}

function runTriggerReminder(
  trigger: AccountReminderTrigger,
  set: StoreSet,
  get: StoreGet,
): boolean {
  const { status, localState } = get();
  const allowed = canShowAccountReminder({
    accountFlagEnabled: isFeatureEnabled('account'),
    isLinked: status === 'linked',
    builtTiers: buildLocalCloudSaveSummary().builtTiers,
    localState,
    trigger,
  });
  if (!allowed) return false;
  recordSessionPrompt('accountLink');
  trackAccountEvent('account_link_prompted', { trigger });
  set({ activeReminder: trigger });
  return true;
}

async function runDismissReminder(set: StoreSet, get: StoreGet): Promise<void> {
  const { activeReminder, localState } = get();
  if (!activeReminder) return;
  const nextLocal = recordReminderDismissal(localState, activeReminder);
  await saveAccountLocalState(nextLocal);
  set({ activeReminder: null, localState: nextLocal });
}

export const useAccountStore = create<AccountStoreState>((set, get) => ({
  status: 'idle',
  session: null,
  localState: defaultAccountLocalState,
  syncing: false,
  conflict: null,
  activeReminder: null,
  shieldJustLinked: false,
  feedbackKey: null,
  bootstrap: (port: AccountPort = supabaseAccountAdapter) => runBootstrap(port, set, get),
  syncNow: () => runSyncNow(set, get),
  linkWithGoogle: () => runLinkGoogle(set, get),
  signInExistingGoogle: () => runSignInExisting(set),
  signOutAndReset: () => runSignOutAndReset(set, get),
  resolveConflict: (choice) => runResolveConflict(choice, set, get),
  triggerReminder: (trigger) => runTriggerReminder(trigger, set, get),
  dismissReminder: () => runDismissReminder(set, get),
  clearFeedback: () => set({ feedbackKey: null }),
}));
