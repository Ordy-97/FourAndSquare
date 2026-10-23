import { describe, expect, it } from 'vitest';
import i18n from 'i18next';
import type { LevelConfig } from '@fourandsquare/game-core';
import { adventureLevelSchema } from './model/schema.js';
import chapter1Data from './data/chapter-1.json';
import chapter2Data from './data/chapter-2.json';
import { describeObjective } from './services/objective.js';
import '../../shared/i18n/index.js';

describe('Adventure Level Validation - Star Criteria & Objectives', () => {
  it('enforces Zod rule: coup3 and coup2 ordering based on victoryCondition', () => {
    const baseMovesConfig = {
      id: 'lvl-test',
      number: 1,
      chapterId: 'chap-1',
      nameKey: 'adventure.levels.1.name',
      showAids: false,
      config: {
        nbRow: 4,
        nbCol: 4,
        only: true,
        totalPoint: 1,
        coups: 4,
        coup2: 6,
        coup3: 4,
        victoryCondition: 'targetScore',
        mode: 'normal',
      },
    };

    expect(() => adventureLevelSchema.parse(baseMovesConfig)).not.toThrow();

    const equalConfig = {
      ...baseMovesConfig,
      config: { ...baseMovesConfig.config, coup2: 6, coup3: 6 },
    };
    expect(() => adventureLevelSchema.parse(equalConfig)).toThrow(
      /Star criteria invalid: coup3 and coup2 ordering mismatch/,
    );

    const greaterMovesConfig = {
      ...baseMovesConfig,
      config: { ...baseMovesConfig.config, coup2: 6, coup3: 7 },
    };
    expect(() => adventureLevelSchema.parse(greaterMovesConfig)).toThrow(
      /Star criteria invalid: coup3 and coup2 ordering mismatch/,
    );

    const baseMaxSqConfig = {
      ...baseMovesConfig,
      config: {
        ...baseMovesConfig.config,
        victoryCondition: 'maxSquares',
        coup2: 2,
        coup3: 3,
      },
    };
    expect(() => adventureLevelSchema.parse(baseMaxSqConfig)).not.toThrow();

    const invertedMaxSqConfig = {
      ...baseMovesConfig,
      config: {
        ...baseMovesConfig.config,
        victoryCondition: 'maxSquares',
        coup2: 3,
        coup3: 2,
      },
    };
    expect(() => adventureLevelSchema.parse(invertedMaxSqConfig)).toThrow(
      /Star criteria invalid: coup3 and coup2 ordering mismatch/,
    );
  });

  it('validates that every level in chapter-1 and chapter-2 respects star ordering', () => {
    const allChapters = [chapter1Data, chapter2Data];

    for (const chapter of allChapters) {
      for (const level of chapter.levels) {
        expect(() => adventureLevelSchema.parse(level)).not.toThrow();
        const { coup2, coup3, victoryCondition } = level.config;
        if (coup2 > 0 && coup3 > 0) {
          if (victoryCondition === 'maxSquares') {
            expect(coup3).toBeGreaterThan(coup2);
          } else {
            expect(coup3).toBeLessThan(coup2);
          }
        }
      }
    }
  });

  it('rejects coups = 0 and accepts coups >= 1 or absent (unlimited)', () => {
    const invalidConfig = {
      id: 'lvl-zero-coups',
      number: 1,
      chapterId: 'chapter-1',
      nameKey: 'adventure.levels.1.name',
      config: { nbRow: 4, nbCol: 4, coups: 0 },
    };
    expect(() => adventureLevelSchema.parse(invalidConfig)).toThrow(/coups must be at least 1/);

    const level1 = chapter1Data.levels[0];
    if (!level1) throw new Error('Missing level 1');
    const parsedLevel1 = adventureLevelSchema.parse(level1);
    expect(parsedLevel1.config.coups).toBeUndefined();

    const level4 = chapter1Data.levels[3];
    if (!level4) throw new Error('Missing level 4');
    const parsedLevel4 = adventureLevelSchema.parse(level4);
    expect(parsedLevel4.config.coups).toBe(1);
  });

  it('describeObjective uses "en N coups maximum" and contains no "moins de"', async () => {
    await i18n.changeLanguage('fr');

    for (const chapter of [chapter1Data, chapter2Data]) {
      for (const level of chapter.levels) {
        const desc = describeObjective(level.config as unknown as LevelConfig);
        const translated = i18n.t(desc.translationKey, desc.params);

        expect(translated.toLowerCase()).not.toContain('moins de');
        if (level.number === 1) {
          expect(translated).toBe('Formez 1 carré pour terminer le niveau.');
        }
      }
    }

    await i18n.changeLanguage('en');
    const firstLevel = chapter1Data.levels[0];
    if (!firstLevel) throw new Error('Missing level 1 in chapter1Data');
    const level1En = describeObjective(firstLevel.config as unknown as LevelConfig);
    const translatedEn = i18n.t(level1En.translationKey, level1En.params);
    expect(translatedEn).toBe('Form 1 square to complete the level.');
    expect(translatedEn.toLowerCase()).not.toContain('fewer than');
  });
});
