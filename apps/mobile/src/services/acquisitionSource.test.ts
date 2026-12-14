// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  ACQ_SRC_STORAGE_KEY,
  captureAcquisitionSource,
  getStoredAcqSrc,
  isValidAcqSrc,
} from './acquisitionSource.js';

describe('acquisitionSource', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates allowed source strings (a-z0-9_-, max 24 chars)', () => {
    expect(isValidAcqSrc('invite')).toBe(true);
    expect(isValidAcqSrc('beta_group-1')).toBe(true);
    expect(isValidAcqSrc('a'.repeat(24))).toBe(true);

    expect(isValidAcqSrc('')).toBe(false);
    expect(isValidAcqSrc('a'.repeat(25))).toBe(false);
    expect(isValidAcqSrc('InviteUpper')).toBe(false);
    expect(isValidAcqSrc('bad src')).toBe(false);
    expect(isValidAcqSrc('bad!src')).toBe(false);
  });

  it('captures valid ?src= parameter and stores it under fas_acq_src', () => {
    const captured = captureAcquisitionSource('?src=invite&foo=bar');
    expect(captured).toBe('invite');
    expect(localStorage.getItem(ACQ_SRC_STORAGE_KEY)).toBe('invite');
    expect(getStoredAcqSrc()).toBe('invite');
  });

  it('stores nothing when ?src= is absent or invalid', () => {
    expect(captureAcquisitionSource('')).toBeNull();
    expect(localStorage.getItem(ACQ_SRC_STORAGE_KEY)).toBeNull();

    expect(captureAcquisitionSource('?src=INVALID!')).toBeNull();
    expect(localStorage.getItem(ACQ_SRC_STORAGE_KEY)).toBeNull();

    expect(captureAcquisitionSource(`?src=${'x'.repeat(25)}`)).toBeNull();
    expect(localStorage.getItem(ACQ_SRC_STORAGE_KEY)).toBeNull();
  });

  it('never overwrites an already-stored acquisition source', () => {
    localStorage.setItem(ACQ_SRC_STORAGE_KEY, 'invite');
    const captured = captureAcquisitionSource('?src=other_campaign');
    expect(captured).toBe('invite');
    expect(localStorage.getItem(ACQ_SRC_STORAGE_KEY)).toBe('invite');
  });
});
