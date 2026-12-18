import { describe, expect, it } from 'vitest';
import type { CloudSaveSummary } from '../model/types.js';
import { isRemoteSaveAhead, shouldPromptCloudMerge } from './cloudSaveSummary.js';

const BASE: CloudSaveSummary = {
  xp: 100,
  totalStars: 10,
  levelReached: 5,
  builtTiers: 2,
  coins: 200,
};

describe('cloudSaveSummary', () => {
  it('detects when remote save is strictly ahead', () => {
    expect(isRemoteSaveAhead(BASE, { ...BASE, levelReached: 6 })).toBe(true);
    expect(isRemoteSaveAhead(BASE, { ...BASE, totalStars: 11 })).toBe(true);
    expect(isRemoteSaveAhead(BASE, { ...BASE, xp: 150 })).toBe(true);
    expect(isRemoteSaveAhead(BASE, { ...BASE, builtTiers: 3 })).toBe(true);
    expect(isRemoteSaveAhead(BASE, BASE)).toBe(false);
    expect(isRemoteSaveAhead({ ...BASE, levelReached: 7 }, BASE)).toBe(false);
  });

  it('prompts merge only when remote is both newer and ahead', () => {
    const ahead = { ...BASE, levelReached: 8 };
    expect(
      shouldPromptCloudMerge(BASE, ahead, '2026-12-15T10:00:00Z', '2026-12-16T10:00:00Z'),
    ).toBe(true);
    expect(
      shouldPromptCloudMerge(BASE, ahead, '2026-12-16T12:00:00Z', '2026-12-16T10:00:00Z'),
    ).toBe(false);
    expect(
      shouldPromptCloudMerge(ahead, BASE, '2026-12-15T10:00:00Z', '2026-12-16T10:00:00Z'),
    ).toBe(false);
  });
});
