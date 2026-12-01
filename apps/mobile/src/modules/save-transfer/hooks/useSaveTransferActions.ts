import { getEconomyStorage } from '../../economy/index.js';
import { getOrCreatePushDeviceId } from '../../notifications/index.js';
import {
  extractSaveSummary,
  isFreshLocalSave,
  isValidTransferCode,
  normalizeTransferCode,
  type SaveTransferFailureReason,
  type SaveTransferPacket,
} from '../model/index.js';
import {
  SaveTransferError,
  applySaveTransferPacket,
  attachRestoreCodeToUrl,
  buildSaveTransferPacket,
  extractPacketEconomySummary,
  resolveSaveTransferPort,
  trackSaveTransferCreated,
  trackSaveTransferFailed,
  trackSaveTransferRedeemed,
} from '../services/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';

function toFailureReason(err: unknown): SaveTransferFailureReason {
  return err instanceof SaveTransferError ? err.reason : 'network_error';
}

export async function generateSaveTransferCode(
  source: 'install' | 'settings',
  attachToUrl: boolean,
): Promise<string | null> {
  const store = useSaveTransferStore.getState();
  if (store.isGenerating) return null;
  store.setIsGenerating(true);
  store.setGenerateError(null);
  try {
    const packet = await buildSaveTransferPacket();
    const res = await resolveSaveTransferPort().createTransfer(packet, getOrCreatePushDeviceId());
    if (attachToUrl) attachRestoreCodeToUrl(res.code);
    store.setGeneratedTransfer(res.code, res.expiresAt);
    trackSaveTransferCreated(source);
    return res.code;
  } catch (err: unknown) {
    const reason = toFailureReason(err);
    store.setGenerateError(reason);
    trackSaveTransferFailed('create', reason);
    return null;
  } finally {
    store.setIsGenerating(false);
  }
}

async function resolveRedeemOutcome(
  code: string,
  packet: SaveTransferPacket,
  source: 'url' | 'code',
): Promise<'restored' | 'merge_required'> {
  const { getAdventureStorage } = await import('../../adventure/index.js');
  const [localEconomy, localAdventure] = await Promise.all([
    getEconomyStorage().load(),
    getAdventureStorage().load(),
  ]);
  const store = useSaveTransferStore.getState();
  if (isFreshLocalSave(localEconomy, localAdventure.boughtChapters)) {
    await applySaveTransferPacket(packet);
    store.dismissPlanB();
    store.setRedeemSheetOpen(false);
    store.setToastMessage({ severity: 'success', textKey: 'saveTransfer.toast.restored' });
    trackSaveTransferRedeemed(source, 'auto');
    return 'restored';
  }
  const [localSummary, browserSummary] = await Promise.all([
    Promise.resolve(extractSaveSummary(localEconomy)),
    extractPacketEconomySummary(packet),
  ]);
  store.setPendingMerge({ code, packet, localSummary, browserSummary });
  store.setRedeemSheetOpen(false);
  return 'merge_required';
}

export async function redeemSaveTransferCode(
  rawCode: string,
  source: 'url' | 'code',
): Promise<'restored' | 'merge_required'> {
  const code = normalizeTransferCode(rawCode);
  if (!isValidTransferCode(code)) {
    trackSaveTransferFailed('redeem', 'invalid_format');
    throw new SaveTransferError('invalid_format');
  }
  try {
    const { packet } = await resolveSaveTransferPort().redeemTransfer(
      code,
      getOrCreatePushDeviceId(),
    );
    return await resolveRedeemOutcome(code, packet, source);
  } catch (err: unknown) {
    const reason = toFailureReason(err);
    trackSaveTransferFailed('redeem', reason);
    throw err instanceof SaveTransferError ? err : new SaveTransferError(reason);
  }
}

export async function confirmKeepLocalSave(): Promise<void> {
  const store = useSaveTransferStore.getState();
  if (!store.pendingMerge) return;
  store.setPendingMerge(null);
  store.setToastMessage({ severity: 'info', textKey: 'saveTransfer.toast.keptLocal' });
  trackSaveTransferRedeemed('code', 'merge_local');
}

export async function confirmUseBrowserSave(): Promise<void> {
  const store = useSaveTransferStore.getState();
  const pending = store.pendingMerge;
  if (!pending) return;
  await applySaveTransferPacket(pending.packet);
  store.setPendingMerge(null);
  store.dismissPlanB();
  store.setToastMessage({ severity: 'success', textKey: 'saveTransfer.toast.restored' });
  trackSaveTransferRedeemed('code', 'merge_browser');
}
