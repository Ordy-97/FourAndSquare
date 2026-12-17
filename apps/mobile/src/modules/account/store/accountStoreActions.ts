import { isFeatureEnabled } from '../../../shared/config/index.js';
import { createCapacitorStorage } from '../../../shared/storage/index.js';
import { applySaveTransferPacket, TRANSFERABLE_STORAGE_KEYS } from '../../save-transfer/index.js';
import { ACCOUNT_ANONYMOUS_ENABLED, ACCOUNT_RETRY_DELAYS_MS } from '../config/accountConfig.js';
import type {
  AccountAuthStatus,
  AccountLocalState,
  AccountSessionSnapshot,
  CloudSaveConflict,
} from '../model/types.js';
import type { AccountPort } from '../services/accountPort.js';
import {
  reconcileCloudSaveOnBoot,
  syncPlayerProfile,
  uploadCloudSaveSnapshot,
} from '../services/accountBootstrap.js';
import { saveAccountLocalState, clearAccountLocalState } from '../services/accountStorage.js';

export function isNavigatorOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

export function getRetryDelayMs(attempt: number): number {
  const idx = Math.min(attempt, ACCOUNT_RETRY_DELAYS_MS.length - 1);
  return ACCOUNT_RETRY_DELAYS_MS[idx] ?? 60_000;
}

export async function wipeTransferableLocalStorage(): Promise<void> {
  const storage = createCapacitorStorage();
  for (const key of TRANSFERABLE_STORAGE_KEYS) {
    await storage.removeItem(key);
    if (typeof window !== 'undefined') window.localStorage.removeItem(key);
  }
  await clearAccountLocalState();
}

export async function ensureAccountSession(port: AccountPort): Promise<{
  readonly session: AccountSessionSnapshot | null;
  readonly status: AccountAuthStatus;
}> {
  const existing = await port.getSession();
  if (existing) {
    const status: AccountAuthStatus = existing.linkedProvider === 'google' ? 'linked' : 'anonymous';
    return { session: existing, status };
  }
  if (!isNavigatorOnline()) return { session: null, status: 'offline_pending' };
  if (!ACCOUNT_ANONYMOUS_ENABLED) return { session: null, status: 'idle' };
  const anon = await port.signInAnonymously();
  if (!anon) return { session: null, status: 'offline_pending' };
  return { session: anon, status: 'anonymous' };
}

export async function linkGoogleWithSession(
  port: AccountPort,
  existingSession: AccountSessionSnapshot | null,
  redirectTo: string,
) {
  if (!existingSession && !ACCOUNT_ANONYMOUS_ENABLED) {
    const result = await port.signInWithGoogle(redirectTo);
    return { ensuredStatus: null, ensuredSession: null, result };
  }
  let activeSession = existingSession;
  if (!activeSession) {
    const ensured = await ensureAccountSession(port);
    if (!ensured.session) {
      return {
        ensuredStatus: ensured.status,
        ensuredSession: null,
        result: { ok: false as const, reason: 'error' as const, message: 'No active session' },
      };
    }
    activeSession = ensured.session;
  }
  const result = await port.linkGoogle(redirectTo);
  return { ensuredStatus: null, ensuredSession: activeSession, result };
}

export async function syncAfterSessionReady(
  port: AccountPort,
  session: AccountSessionSnapshot,
  localState: AccountLocalState,
) {
  if (!isFeatureEnabled('account')) return { localState, conflict: null };
  await syncPlayerProfile(port, session, import.meta.env.VITE_APP_VERSION || '1.0.0');
  const reconciled = await reconcileCloudSaveOnBoot(port, session, localState);
  const nextLocal = reconciled.syncedAt
    ? { ...localState, lastSyncedAt: reconciled.syncedAt }
    : localState;
  if (reconciled.syncedAt) await saveAccountLocalState(nextLocal);
  return { localState: nextLocal, conflict: reconciled.conflict };
}

export async function applyConflictChoice(params: {
  readonly port: AccountPort;
  readonly choice: 'local' | 'remote';
  readonly conflict: CloudSaveConflict;
  readonly session: AccountSessionSnapshot;
  readonly localState: AccountLocalState;
}): Promise<AccountLocalState> {
  const { port, choice, conflict, session, localState } = params;
  if (choice === 'remote') {
    await applySaveTransferPacket(conflict.remotePacket, undefined, { reloadStores: true });
    const nextLocal = { ...localState, lastSyncedAt: conflict.remoteUpdatedAt };
    await saveAccountLocalState(nextLocal);
    return nextLocal;
  }
  const syncedAt = await uploadCloudSaveSnapshot(port, session.userId);
  const nextLocal = syncedAt ? { ...localState, lastSyncedAt: syncedAt } : localState;
  if (syncedAt) await saveAccountLocalState(nextLocal);
  return nextLocal;
}
