import { describe, expect, it } from 'vitest';
import chapter1Data from '../data/chapter-1.json';
import chapter2Data from '../data/chapter-2.json';
import { adventureLevelSchema } from '../model/schema.js';
import {
  detectLevelRuleVariants,
  getFirstUnseenRuleVariant,
  getPrimaryRuleVariantForLevel,
  getPrimaryRuleVariantsForLevel,
  getUnseenRuleVariantsForLevel,
} from './ruleVariants.js';

const ch1Levels = chapter1Data.levels.map((l) => adventureLevelSchema.parse(l));
const ch2Levels = chapter2Data.levels.map((l) => adventureLevelSchema.parse(l));
const allLevels = [...ch1Levels, ...ch2Levels];
const getLvl = (index: number) => {
  const found = ch1Levels[index];
  if (!found) throw new Error(`Missing level at index ${index}`);
  return found;
};
const lvl1 = getLvl(0);
const lvl4 = getLvl(3);
const lvl5 = getLvl(4);
const lvl6 = getLvl(5);
const lvl8 = ch2Levels[1];
if (!lvl8) throw new Error('Missing chapter 2 level 8');

describe('ruleVariants detection and one-time filtering', () => {
  it('separates nested_big_squares on level 5 and obstacles on chapter 2 level 8', () => {
    expect(detectLevelRuleVariants(lvl1)).toEqual([]);
    expect(getPrimaryRuleVariantForLevel(lvl1)).toBeNull();
    expect(getPrimaryRuleVariantsForLevel(lvl5)).toEqual(['nested_big_squares']);
    expect(getPrimaryRuleVariantsForLevel(lvl8)).toEqual(['obstacles']);
    expect(
      getUnseenRuleVariantsForLevel({
        level: lvl5,
        allLevels,
        completedLevels: {},
        seenRuleVariants: [],
      }),
    ).toEqual(['nested_big_squares']);
    expect(
      getUnseenRuleVariantsForLevel({
        level: lvl8,
        allLevels,
        completedLevels: {},
        seenRuleVariants: [],
      }),
    ).toEqual(['obstacles']);
    expect(detectLevelRuleVariants(lvl6)).toContain('move_limit');
    expect(getPrimaryRuleVariantForLevel(lvl6)).toBe('move_limit');
  });

  it('skips variants already seen or already encountered in completed levels', () => {
    expect(
      getFirstUnseenRuleVariant({
        level: lvl6,
        allLevels,
        completedLevels: {},
        seenRuleVariants: [],
      }),
    ).toBe('move_limit');

    expect(
      getFirstUnseenRuleVariant({
        level: lvl6,
        allLevels,
        completedLevels: { '4': { stars: 3 } },
        seenRuleVariants: [],
      }),
    ).toBe('move_limit');

    expect(
      getFirstUnseenRuleVariant({
        level: lvl6,
        allLevels,
        completedLevels: { '4': { stars: 3 } },
        seenRuleVariants: ['move_limit'],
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
