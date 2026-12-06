import { describe, expect, it } from 'vitest';
import chapter1Data from '../data/chapter-1.json';
import { adventureLevelSchema } from '../model/schema.js';
import {
  detectLevelRuleVariants,
  getFirstUnseenRuleVariant,
  getPrimaryRuleVariantForLevel,
} from './ruleVariants.js';

const allLevels = chapter1Data.levels.map((l) => adventureLevelSchema.parse(l));
const getLvl = (index: number) => {
  const found = allLevels[index];
  if (!found) throw new Error(`Missing level at index ${index}`);
  return found;
};
const lvl1 = getLvl(0);
const lvl4 = getLvl(3);
const lvl6 = getLvl(5);

describe('ruleVariants detection and one-time filtering', () => {
  it('returns empty variants for baseline levels 1-3 and detects race_target on level 6', () => {
    expect(detectLevelRuleVariants(lvl1)).toEqual([]);
    expect(getPrimaryRuleVariantForLevel(lvl1)).toBeNull();
    expect(detectLevelRuleVariants(lvl6)).toContain('race_target');
    expect(getPrimaryRuleVariantForLevel(lvl6)).toBe('race_target');
  });

  it('skips variants already seen or already encountered in completed levels', () => {
    expect(
      getFirstUnseenRuleVariant({
        level: lvl6,
        allLevels,
        completedLevels: {},
        seenRuleVariants: [],
      }),
    ).toBe('race_target');

    expect(
      getFirstUnseenRuleVariant({
        level: lvl6,
        allLevels,
        completedLevels: { '4': { stars: 3 } },
        seenRuleVariants: ['race_target'],
      }),
    ).toBeNull();

    expect(
      getFirstUnseenRuleVariant({
        level: lvl6,
        allLevels,
        completedLevels: { '6': { stars: 2 } },
        seenRuleVariants: [],
      }),
    ).toBeNull();

    expect(
      getFirstUnseenRuleVariant({
        level: lvl4,
        allLevels,
        completedLevels: { '4': { stars: 3 } },
        seenRuleVariants: [],
      }),
    ).toBeNull();
  });
});
