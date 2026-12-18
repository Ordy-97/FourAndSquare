import { afterEach, describe, expect, it } from 'vitest';
import { validateLevel } from '@fourandsquare/game-core';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { DEFAULT_CHAPTERS_RAW } from './index.js';
import { TODO_SPEC_LOT5_REPLACED_LEVELS } from './lot5LevelOverrides.js';
import { LocalLevelRepository } from '../services/levelRepository.js';
import { detectLevelRuleVariants } from '../services/ruleVariants.js';

describe('Lot 5 — Adventure rectangular & squareSizes overrides', () => {
  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('keeps baseline chapters square when squareSizes feature flag is false', async () => {
    setFeatureFlagOverride('squareSizes', false);
    const repo = new LocalLevelRepository(DEFAULT_CHAPTERS_RAW);
    const levels = await repo.getAllLevels();
    expect(levels.filter((l) => l.config.nbRow !== l.config.nbCol)).toHaveLength(0);
    expect(levels.some((l) => Boolean(l.config.squareSizes))).toBe(false);
  });

  it('passes levelValidator on all Lot 5 replaced levels when enabled', async () => {
    setFeatureFlagOverride('squareSizes', true);
    const levels = await new LocalLevelRepository(DEFAULT_CHAPTERS_RAW).getAllLevels();
    for (const num of TODO_SPEC_LOT5_REPLACED_LEVELS) {
      const lvl = levels.find((l) => l.number === num);
      expect(lvl).toBeDefined();
      if (!lvl) continue;
      const res = validateLevel(lvl.config, { id: lvl.id, number: lvl.number });
      expect(res.valid, `${lvl.id}: ${JSON.stringify(res.issues)}`).toBe(true);
    }
  });

  it('applies Ch 3 7x4, Ch 6 9x6 + tide, and Ch 8 2x2+ / variable points rules', async () => {
    setFeatureFlagOverride('squareSizes', true);
    const levels = await new LocalLevelRepository(DEFAULT_CHAPTERS_RAW).getAllLevels();
    const getLevel = (n: number) => {
      const found = levels.find((l) => l.number === n);
      if (!found) throw new Error(`Missing ${n}`);
      return found;
    };
    const l14 = getLevel(14);
    const l44 = getLevel(44);
    const l63 = getLevel(63);
    const l67 = getLevel(67);
    expect([l14.config.nbRow, l14.config.nbCol]).toEqual([7, 4]);
    expect([l44.config.nbRow, l44.config.nbCol]).toEqual([9, 6]);
    expect(l63.config.squareSizes).toEqual({ min: 2 });
    expect(l67.config.squareSizes).toEqual({ min: 1, points: { 1: 1, 2: 2, 3: 4 } });
    expect(detectLevelRuleVariants(l14)).toContain('rectangular_grid');
    expect(detectLevelRuleVariants(l63)).toContain('square_sizes');
  });
});
