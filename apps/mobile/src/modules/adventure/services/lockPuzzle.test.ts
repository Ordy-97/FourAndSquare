import { describe, expect, it } from 'vitest';
import { LocalLevelRepository } from './levelRepository.js';
import { isLockPuzzleConfig } from './lockPuzzle.js';

describe('isLockPuzzleConfig', () => {
  it('detects level 35 (noConcede, no total, gifted lock) and nothing else around it', async () => {
    const repo = new LocalLevelRepository();
    const l35 = await repo.getLevel('level-35');
    const l34 = await repo.getLevel('level-34');
    const l50 = await repo.getLevel('level-50');
    const l4 = await repo.getLevel('level-4');
    expect(isLockPuzzleConfig(l35?.config)).toBe(true);
    expect(isLockPuzzleConfig(l34?.config)).toBe(false);
    expect(isLockPuzzleConfig(l50?.config)).toBe(false);
    expect(isLockPuzzleConfig(l4?.config)).toBe(false);
    expect(isLockPuzzleConfig(undefined)).toBe(false);
  });
});
