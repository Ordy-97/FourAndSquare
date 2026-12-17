import { isFeatureEnabled } from '../../../shared/config/index.js';
import { ACCOUNT_ANONYMOUS_ENABLED, SHIELD_CLOSE_ANIMATION_MS } from '../config/accountConfig.js';
import type { AccountPort } from '../services/accountPort.js';
import {
  resolveOAuthRedirectUrl,
  trackAccountEvent,
  uploadCloudSaveSnapshot,
} from '../services/accountBootstrap.js';
import { createCloudSaveScheduler } from '../services/cloudSaveScheduler.js';
import { attachCloudSaveListeners } from '../services/cloudSaveStorageObserver.js';
import { loadAccountLocalState, saveAccountLocalState } from '../services/accountStorage.js';
import { supabaseAccountAdapter } from '../services/supabaseAccountAdapter.js';
import {
  applyConflictChoice,
  ensureAccountSession,
  getRetryDelayMs,
  isNavigatorOnline,
  linkGoogleWithSession,
  syncAfterSessionReady,
} from './accountStoreActions.js';
import type { AccountStoreState, StoreGet, StoreSet } from './accountStoreTypes.js';

export type { AccountStoreState, StoreGet, StoreSet };

let activePort: AccountPort = supabaseAccountAdapter;
let retryIndex = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let detachListeners: (() => void) | null = null;

export function getActiveAccountPort(): AccountPort {
  return activePort;
}

function scheduleBootstrapRetry(fn: () => void): void {
  if (retryTimer || retryIndex >= 5) return;
  const delay = getRetryDelayMs(retryIndex);
  retryIndex += 1;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    fn();
  }, delay);
}

export async function runBootstrap(port: AccountPort, set: StoreSet, get: StoreGet): Promise<void> {
  activePort = port;
  if (!isFeatureEnabled('account')) return;
  const localState = await loadAccountLocalState();
  set({ localState });
  const { session, status } = await ensureAccountSession(activePort);
  if (!session) {
    set({ status });
    if (ACCOUNT_ANONYMOUS_ENABLED) {
      scheduleBootstrapRetry(() => void get().bootstrap(activePort));
    }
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

export async function runSyncNow(set: StoreSet, get: StoreGet): Promise<boolean> {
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

export async function runLinkGoogle(set: StoreSet, get: StoreGet): Promise<boolean> {
  const { ensuredStatus, ensuredSession, result } = await linkGoogleWithSession(
    activePort,
    get().session,
    resolveOAuthRedirectUrl(),
  );
  if (ensuredStatus) {
    trackAccountEvent('account_link_failed', { reason: 'no_session' });
    set({ status: ensuredStatus, feedbackKey: 'account.feedback.linkFailed' });
    return false;
  }
  if (!get().session && ensuredSession) set({ session: ensuredSession, status: 'anonymous' });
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

export async function runSignInExisting(set: StoreSet): Promise<boolean> {
  const result = await activePort.signInWithGoogle(resolveOAuthRedirectUrl());
  if (result.ok) return true;
  trackAccountEvent('account_link_failed', { reason: result.reason });
  set({ feedbackKey: 'account.feedback.linkFailed' });
  return false;
}

export async function runResolveConflict(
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
