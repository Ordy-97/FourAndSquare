import { APP_BASE_URL, LEGACY_WEB_HOSTS } from '../../../shared/config/index.js';
import { isNativePlatform } from '../../../shared/platform/index.js';

export const DOMAIN_MIGRATION_BANNER_DISMISSED_KEY = 'fas_domain_migration_banner_dismissed_at';
export const DOMAIN_MIGRATION_BANNER_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function isLegacyWebDomain(hostname?: string): boolean {
  if (isNativePlatform()) return false;
  const host = (
    hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '')
  ).toLowerCase();
  return (LEGACY_WEB_HOSTS as readonly string[]).includes(host);
}

export function readDomainMigrationBannerDismissedAt(): number | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DOMAIN_MIGRATION_BANNER_DISMISSED_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function markDomainMigrationBannerDismissed(nowMs: number = Date.now()): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(DOMAIN_MIGRATION_BANNER_DISMISSED_KEY, String(nowMs));
  } catch {
    // Ignore storage unavailability
  }
}

export function shouldShowDomainMigrationBanner(params?: {
  readonly hostname?: string;
  readonly nowMs?: number;
  readonly lastDismissedAt?: number | null;
}): boolean {
  if (!isLegacyWebDomain(params?.hostname)) return false;
  const last =
    params?.lastDismissedAt !== undefined
      ? params.lastDismissedAt
      : readDomainMigrationBannerDismissedAt();
  if (last === null) return true;
  const now = params?.nowMs ?? Date.now();
  return now - last >= DOMAIN_MIGRATION_BANNER_COOLDOWN_MS;
}

export function buildTargetDomainRestoreUrl(code?: string | null): string {
  if (!code) return `${APP_BASE_URL}/`;
  return `${APP_BASE_URL}/?restore=${encodeURIComponent(code)}`;
}
