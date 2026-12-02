import { getDisplayMode } from '../shared/pwa/index.js';
import { captureAcquisitionSource, getStoredAcqSrc } from './acquisitionSource.js';

export const SESSION_STORAGE_KEY = 'fas_analytics_session_id';
export const OPT_OUT_KEY = 'analytics_opt_out';
export const PWA_INSTALLED_TRACKED_KEY = 'fas_pwa_installed_tracked';

export function isOptedOut(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(OPT_OUT_KEY) === '1';
}

export function optOut(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(OPT_OUT_KEY, '1');
  }
}

export function optIn(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(OPT_OUT_KEY);
  }
}

export function initSession(): string {
  if (typeof sessionStorage === 'undefined') return 'default-session';
  let sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionId) {
    sessionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `fas-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }
  return sessionId;
}

export function buildEnrichedProperties(
  properties?: Record<string, unknown>,
): Record<string, unknown> {
  captureAcquisitionSource();
  const acqSrc = getStoredAcqSrc();
  return {
    ...(properties ?? {}),
    display_mode: getDisplayMode(),
    ...(acqSrc ? { acq_src: acqSrc } : {}),
  };
}

export function hasTrackedStandaloneInstall(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(PWA_INSTALLED_TRACKED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markStandaloneInstallTracked(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(PWA_INSTALLED_TRACKED_KEY, '1');
    return true;
  } catch {
    return false;
  }
}
