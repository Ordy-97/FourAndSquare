export const ACQ_SRC_STORAGE_KEY = 'fas_acq_src';

const ACQ_SRC_REGEX = /^[a-z0-9_-]{1,24}$/;

export function isValidAcqSrc(value: unknown): value is string {
  return typeof value === 'string' && ACQ_SRC_REGEX.test(value);
}

export function getStoredAcqSrc(): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ACQ_SRC_STORAGE_KEY);
    return isValidAcqSrc(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function captureAcquisitionSource(search?: string): string | null {
  const existing = getStoredAcqSrc();
  if (existing) return existing;
  if (search === undefined && typeof window === 'undefined') return null;

  try {
    const query = search ?? window.location.search;
    const raw = new URLSearchParams(query).get('src');
    if (!isValidAcqSrc(raw)) return null;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ACQ_SRC_STORAGE_KEY, raw);
    }
    return raw;
  } catch {
    return null;
  }
}
