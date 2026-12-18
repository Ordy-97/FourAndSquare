import { isNativePlatform } from '../../../shared/platform/index.js';
import { getOrCreateDeviceId } from '../../../shared/device/index.js';
import { track } from '../../../services/analyticsService.js';
import { buildSaveTransferPacket, applySaveTransferPacket } from '../../save-transfer/index.js';
import {
  APP_LINK_ORIGIN,
  AUTH_CALLBACK_PATH,
  CLOUD_SAVE_MAX_PAYLOAD_BYTES,
  CLOUD_SAVE_VERSION,
} from '../config/accountConfig.js';
import type { AccountPort } from './accountPort.js';
import {
  buildLocalCloudSaveSummary,
  cloudSummaryToSaveSummary,
  isLocalProgressEmpty,
  shouldPromptCloudMerge,
} from './cloudSaveSummary.js';
import type {
  AccountLocalState,
  AccountSessionSnapshot,
  CloudSaveConflict,
} from '../model/types.js';

export function resolveOAuthRedirectUrl(): string {
  if (isNativePlatform() || typeof window === 'undefined') {
    return `${APP_LINK_ORIGIN}${AUTH_CALLBACK_PATH}`;
  }
  return `${window.location.origin}${AUTH_CALLBACK_PATH}`;
}

export async function syncPlayerProfile(
  port: AccountPort,
  session: AccountSessionSnapshot,
  appVersion: string,
): Promise<void> {
  await port.upsertPlayerProfile({
    id: session.userId,
    pseudo: null,
    avatarSeed: null,
    equippedCosmetics: {},
    linkedProvider: session.linkedProvider,
    appVersion,
  });
}

export async function uploadCloudSaveSnapshot(
  port: AccountPort,
  playerId: string,
): Promise<string | null> {
  const packet = await buildSaveTransferPacket();
  const serializedSize = new TextEncoder().encode(JSON.stringify(packet)).length;
  if (serializedSize > CLOUD_SAVE_MAX_PAYLOAD_BYTES) return null;
  const summary = buildLocalCloudSaveSummary();
  return port.upsertCloudSave({
    playerId,
    version: CLOUD_SAVE_VERSION,
    payload: packet,
    summary,
    deviceId: getOrCreateDeviceId(),
  });
}

export async function reconcileCloudSaveOnBoot(
  port: AccountPort,
  session: AccountSessionSnapshot,
  localState: AccountLocalState,
): Promise<{ readonly conflict: CloudSaveConflict | null; readonly syncedAt: string | null }> {
  const remote = await port.fetchCloudSave(session.userId);
  const localSummary = buildLocalCloudSaveSummary();

  if (!remote) {
    const syncedAt = await uploadCloudSaveSnapshot(port, session.userId);
    return { conflict: null, syncedAt };
  }

  if (isLocalProgressEmpty(localSummary) && remote.summary.xp > 0) {
    await applySaveTransferPacket(remote.payload, undefined, { reloadStores: true });
    return { conflict: null, syncedAt: remote.updatedAt };
  }

  if (
    shouldPromptCloudMerge(localSummary, remote.summary, localState.lastSyncedAt, remote.updatedAt)
  ) {
    return {
      conflict: {
        localSummary: cloudSummaryToSaveSummary(localSummary),
        remoteSummary: cloudSummaryToSaveSummary(remote.summary),
        remotePacket: remote.payload,
        remoteUpdatedAt: remote.updatedAt,
      },
      syncedAt: localState.lastSyncedAt,
    };
  }

  const syncedAt = await uploadCloudSaveSnapshot(port, session.userId);
  return { conflict: null, syncedAt };
}

export function trackAccountEvent(
  eventName: 'account_link_prompted' | 'account_linked' | 'account_link_failed',
  properties?: Record<string, unknown>,
): void {
  track({ eventName, properties });
}
