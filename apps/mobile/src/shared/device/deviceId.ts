export const DEVICE_ID_STORAGE_KEY = 'fas_push_device_id';

/**
 * Note on iOS PWA storage isolation:
 * On iOS, an installed standalone PWA uses an isolated storage container separate from Safari,
 * so the same player can have 2 distinct device_id values (one in Safari, one in standalone).
 * This is expected platform behavior — do not attempt to work around it.
 */
let memoryFallbackId: string | null = null;

function generateDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `dev-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

export function getExistingDeviceId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    return existing && existing.trim().length > 0 ? existing : null;
  } catch {
    return memoryFallbackId;
  }
}

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'device-ssr';
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.trim().length > 0) return existing;
    const generated = generateDeviceId();
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    if (!memoryFallbackId) {
      memoryFallbackId = generateDeviceId();
    }
    return memoryFallbackId;
  }
}

export function resetMemoryDeviceIdForTest(): void {
  memoryFallbackId = null;
}
