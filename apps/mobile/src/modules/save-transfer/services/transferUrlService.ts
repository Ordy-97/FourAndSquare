import { SAVE_TRANSFER_CONFIG } from '../config/saveTransferConfig.js';
import { isValidTransferCode, normalizeTransferCode } from '../model/index.js';

export function readRestoreCodeFromUrl(searchOverride?: string): string | null {
  if (typeof window === 'undefined' && searchOverride === undefined) return null;
  try {
    const search = searchOverride ?? window.location.search;
    const params = new URLSearchParams(search);
    const raw = params.get(SAVE_TRANSFER_CONFIG.restoreQueryParam);
    if (!raw) return null;
    const normalized = normalizeTransferCode(raw);
    return isValidTransferCode(normalized) ? normalized : raw.trim();
  } catch {
    return null;
  }
}

export function attachRestoreCodeToUrl(code: string): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    url.searchParams.set(SAVE_TRANSFER_CONFIG.restoreQueryParam, normalizeTransferCode(code));
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history API errors
  }
}

export function stripRestoreCodeFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(SAVE_TRANSFER_CONFIG.restoreQueryParam)) return;
    url.searchParams.delete(SAVE_TRANSFER_CONFIG.restoreQueryParam);
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history API errors
  }
}

export async function requestPersistentStorage(): Promise<boolean | null> {
  if (typeof navigator === 'undefined') return null;
  const storageApi = navigator.storage;
  if (!storageApi || typeof storageApi.persist !== 'function') return null;
  try {
    return await storageApi.persist();
  } catch {
    return null;
  }
}
