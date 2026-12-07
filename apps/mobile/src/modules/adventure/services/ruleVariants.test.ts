import { describe, expect, it } from 'vitest';
import chapter1Data from '../data/chapter-1.json';
import chapter2Data from '../data/chapter-2.json';
import chapter5Data from '../data/chapter-5.json';
import chapter6Data from '../data/chapter-6.json';
import chapter7Data from '../data/chapter-7.json';
import chapter8Data from '../data/chapter-8.json';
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
const laterLevels = [
  ...chapter5Data.levels,
  ...chapter6Data.levels,
  ...chapter7Data.levels,
  ...chapter8Data.levels,
].map((l) => adventureLevelSchema.parse(l));
const allLevels = [...ch1Levels, ...ch2Levels, ...laterLevels];
const findByNum = (num: number) => {
  const found = allLevels.find((l) => l.number === num);
  if (!found) throw new Error(`Missing level ${num}`);
  return found;
};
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

  it('presents signature chapter rules before persistent bonuses (ice, tide, survive, neutral, tilted, size3, double)', () => {
    const cases: readonly (readonly [number, string])[] = [
      [33, 'ice'],
      [43, 'tide'],
      [50, 'survive'],
      [53, 'neutral'],
      [54, 'shape_tilted'],
      [55, 'shape_size3'],
      [60, 'double_square'],
      [70, 'shape_tilted'],
    ];
    for (const [num, expected] of cases) {
      const lvl = findByNum(num);
      const completed: Record<string, { stars: number }> = {};
      for (let i = 1; i < num; i += 1) completed[String(i)] = { stars: 3 };
      expect(getPrimaryRuleVariantForLevel(lvl)).toBe(expected);
      expect(
        getFirstUnseenRuleVariant({
          level: lvl,
          allLevels,
          completedLevels: completed,
          seenRuleVariants: [],
        }),
      ).toBe(num === 70 ? null : expected);
    }
  });
});
