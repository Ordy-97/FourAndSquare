import { getPlatform, type PlatformEnv } from '../../../shared/platform/index.js';

export const PLAY_STORE_BANNER_DISMISSED_KEY = 'fas_play_store_banner_dismissed_at';
export const PLAY_STORE_BANNER_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export function readPlayStoreBannerDismissedAt(): number | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PLAY_STORE_BANNER_DISMISSED_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function markPlayStoreBannerDismissed(nowMs: number = Date.now()): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PLAY_STORE_BANNER_DISMISSED_KEY, String(nowMs));
  } catch {
    // Ignore storage unavailability
  }
}

export function shouldShowPlayStoreBanner(params?: {
  readonly nowMs?: number;
  readonly lastDismissedAt?: number | null;
  readonly env?: PlatformEnv;
}): boolean {
  if (getPlatform(params?.env) !== 'pwa_android') return false;
  const last =
    params?.lastDismissedAt !== undefined
      ? params.lastDismissedAt
      : readPlayStoreBannerDismissedAt();
  if (last === null) return true;
  const now = params?.nowMs ?? Date.now();
  return now - last >= PLAY_STORE_BANNER_COOLDOWN_MS;
}
