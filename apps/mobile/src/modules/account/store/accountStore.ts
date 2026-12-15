import { create } from 'zustand';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { recordSessionPrompt } from '../../../shared/lib/sessionPromptArbiter.js';
import { SHIELD_CLOSE_ANIMATION_MS } from '../config/accountConfig.js';
import { defaultAccountLocalState } from '../model/schema.js';
import type {
  AccountAuthStatus,
  AccountLocalState,
  AccountReminderTrigger,
  AccountSessionSnapshot,
  CloudSaveConflict,
} from '../model/types.js';
import type { AccountPort } from '../services/accountPort.js';
import {
  resolveOAuthRedirectUrl,
  trackAccountEvent,
  uploadCloudSaveSnapshot,
} from '../services/accountBootstrap.js';
import {
  canShowAccountReminder,
  recordReminderDismissal,
} from '../services/accountReminderPolicy.js';
import { buildLocalCloudSaveSummary } from '../services/cloudSaveSummary.js';
import { createCloudSaveScheduler } from '../services/cloudSaveScheduler.js';
import { attachCloudSaveListeners } from '../services/cloudSaveStorageObserver.js';
import { loadAccountLocalState, saveAccountLocalState } from '../services/accountStorage.js';
import { supabaseAccountAdapter } from '../services/supabaseAccountAdapter.js';
import {
  applyConflictChoice,
  ensureAccountSession,
  getRetryDelayMs,
  isNavigatorOnline,
  syncAfterSessionReady,
  wipeTransferableLocalStorage,
} from './accountStoreActions.js';

interface AccountStoreState {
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

type StoreSet = (p: Partial<AccountStoreState>) => void;
type StoreGet = () => AccountStoreState;
let activePort: AccountPort = supabaseAccountAdapter;
let retryIndex = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let detachListeners: (() => void) | null = null;

function scheduleBootstrapRetry(fn: () => void): void {
  if (retryTimer) return;
  const delay = getRetryDelayMs(retryIndex);
  retryIndex += 1;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    fn();
  }, delay);
}

async function runBootstrap(port: AccountPort, set: StoreSet, get: StoreGet): Promise<void> {
  activePort = port;
  if (!isFeatureEnabled('account')) return;
  const localState = await loadAccountLocalState();
  set({ localState });
  const { session, status } = await ensureAccountSession(activePort);
  if (!session) {
    set({ status });
    scheduleBootstrapRetry(() => void get().bootstrap(activePort));
    return;
  }
  retryIndex = 0;
  set({ session, status });
  const synced = await syncAfterSessionReady(activePort, session, localState);
  set({ localState: synced.localState, conflict: synced.conflict });
  if (!detachListeners) {
    const scheduler = createCloudSaveScheduler({
      isOnline: isNavigatorOnline,
      nowMs: () => Date.now(),
      onFlush: () => get().syncNow(),
    });
    detachListeners = attachCloudSaveListeners(scheduler);
  }
}

async function runSyncNow(set: StoreSet, get: StoreGet): Promise<boolean> {
  const { session, localState } = get();
  if (!session || !isNavigatorOnline()) return false;
  set({ syncing: true });
  try {
    const syncedAt = await uploadCloudSaveSnapshot(activePort, session.userId);
    if (!syncedAt) return false;
    const nextLocal = { ...localState, lastSyncedAt: syncedAt };
    await saveAccountLocalState(nextLocal);
    set({ localState: nextLocal });
    return true;
  } finally {
    set({ syncing: false });
  }
}

async function runLinkGoogle(set: StoreSet, get: StoreGet): Promise<boolean> {
  const result = await activePort.linkGoogle(resolveOAuthRedirectUrl());
  if (!result.ok) {
    trackAccountEvent('account_link_failed', { reason: result.reason });
    set({ feedbackKey: 'account.feedback.linkFailed' });
    return false;
  }
  if (!result.redirected) {
    const session = await activePort.getSession();
    if (session?.linkedProvider === 'google') {
      trackAccountEvent('account_linked', { trigger: get().activeReminder ?? 'settings' });
      set({
        session,
        status: 'linked',
        shieldJustLinked: true,
        feedbackKey: 'account.feedback.linkedSuccess',
      });
      setTimeout(
        () => set({ activeReminder: null, shieldJustLinked: false }),
        SHIELD_CLOSE_ANIMATION_MS,
      );
    }
  }
  return true;
}

async function runSignInExisting(set: StoreSet): Promise<boolean> {
  const result = await activePort.signInWithGoogle(resolveOAuthRedirectUrl());
  if (result.ok) return true;
  trackAccountEvent('account_link_failed', { reason: result.reason });
  set({ feedbackKey: 'account.feedback.linkFailed' });
  return false;
}

async function runResolveConflict(
  choice: 'local' | 'remote',
  set: StoreSet,
  get: StoreGet,
): Promise<void> {
  const { conflict, session, localState } = get();
  if (!conflict || !session) return set({ conflict: null });
  const nextLocal = await applyConflictChoice({
    port: activePort,
    choice,
    conflict,
    session,
    localState,
  });
  set({ conflict: null, localState: nextLocal });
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
  bootstrap: (port = supabaseAccountAdapter) => runBootstrap(port, set, get),
  syncNow: () => runSyncNow(set, get),
  linkWithGoogle: () => runLinkGoogle(set, get),
  signInExistingGoogle: () => runSignInExisting(set),
  async signOutAndReset() {
    await activePort.signOut();
    await wipeTransferableLocalStorage();
    set({
      session: null,
      status: 'idle',
      localState: defaultAccountLocalState,
      conflict: null,
      feedbackKey: 'account.feedback.signedOut',
    });
    await get().bootstrap(activePort);
  },
  resolveConflict: (choice) => runResolveConflict(choice, set, get),
  triggerReminder(trigger) {
    const { status, localState } = get();
    if (
      !canShowAccountReminder({
        accountFlagEnabled: isFeatureEnabled('account'),
        isLinked: status === 'linked',
        builtTiers: buildLocalCloudSaveSummary().builtTiers,
        localState,
        trigger,
      })
    )
      return false;
    recordSessionPrompt('accountLink');
    trackAccountEvent('account_link_prompted', { trigger });
    set({ activeReminder: trigger });
    return true;
  },
  async dismissReminder() {
    const { activeReminder, localState } = get();
    if (!activeReminder) return;
    const nextLocal = recordReminderDismissal(localState, activeReminder);
    await saveAccountLocalState(nextLocal);
    set({ activeReminder: null, localState: nextLocal });
  },
  clearFeedback: () => set({ feedbackKey: null }),
}));
