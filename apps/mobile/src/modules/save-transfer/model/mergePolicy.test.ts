import { describe, expect, it } from 'vitest';
import { defaultEconomyData, type EconomyData } from '../../economy/index.js';
import {
  extractSaveSummary,
  isFreshLocalSave,
  isValidTransferCode,
  normalizeTransferCode,
} from './mergePolicy.js';

describe('save-transfer mergePolicy & code helpers', () => {
  it('normalizes and validates 6-character transfer codes', () => {
    expect(normalizeTransferCode(' k7m-2qx ')).toBe('K7M2QX');
    expect(isValidTransferCode('k7m 2qx')).toBe(true);
    expect(isValidTransferCode('K7M2QX')).toBe(true);
    expect(isValidTransferCode('K7M2Q')).toBe(false);
    expect(isValidTransferCode('O1L0I2')).toBe(false);
  });

  it('detects fresh vs non-fresh local saves accurately', () => {
    expect(isFreshLocalSave(defaultEconomyData, [])).toBe(true);

    const withLevel: EconomyData = {
      ...defaultEconomyData,
      completedLevels: { '1': { stars: 3 } },
    };
    expect(isFreshLocalSave(withLevel, [])).toBe(false);
    expect(isFreshLocalSave({ ...defaultEconomyData, coins: 10 }, [])).toBe(false);
    expect(isFreshLocalSave(defaultEconomyData, ['chapter-2'])).toBe(false);
    expect(
      isFreshLocalSave(
        {
          ...defaultEconomyData,
          bonusInventory: { ...defaultEconomyData.bonusInventory, hint: 1 },
        },
        [],
      ),
    ).toBe(false);
  });

  it('extracts levelReached, totalStars and coins summary', () => {
    const economy: EconomyData = {
      ...defaultEconomyData,
      coins: 350,
      completedLevels: {
        '1': { stars: 3 },
        '2': { stars: 2 },
        '5': { stars: 1 },
      },
    };
    expect(extractSaveSummary(economy)).toEqual({
      levelReached: 6,
      totalStars: 6,
      coins: 350,
    });
    expect(extractSaveSummary(defaultEconomyData)).toEqual({
      levelReached: 1,
      totalStars: 0,
      coins: 0,
    });
  });
});
