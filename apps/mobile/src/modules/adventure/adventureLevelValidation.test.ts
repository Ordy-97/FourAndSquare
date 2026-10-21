import { describe, expect, it } from 'vitest';
import i18n from 'i18next';
import type { LevelConfig } from '@fourandsquare/game-core';
import { adventureLevelSchema } from './model/schema.js';
import chapter1Data from './data/chapter-1.json';
import chapter2Data from './data/chapter-2.json';
import { describeObjective } from './services/objective.js';
import '../../shared/i18n/index.js';

describe('Adventure Level Validation - Star Criteria & Objectives', () => {
  it('enforces Zod rule: coup3 must be strictly less than coup2', () => {
    const baseConfig = {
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

    // Valid: 4 < 6
    expect(() => adventureLevelSchema.parse(baseConfig)).not.toThrow();

    // Invalid: coup3 == coup2 (6 == 6)
    const equalConfig = {
      ...baseConfig,
      config: { ...baseConfig.config, coup2: 6, coup3: 6 },
    };
    expect(() => adventureLevelSchema.parse(equalConfig)).toThrow(
      /coup3 must be strictly less than coup2/,
    );

    // Invalid: coup3 > coup2 (7 > 6)
    const greaterConfig = {
      ...baseConfig,
      config: { ...baseConfig.config, coup2: 6, coup3: 7 },
    };
    expect(() => adventureLevelSchema.parse(greaterConfig)).toThrow(
      /coup3 must be strictly less than coup2/,
    );
  });

  it('validates that every level in chapter-1 and chapter-2 respects coup3 < coup2', () => {
    const allChapters = [chapter1Data, chapter2Data];

    for (const chapter of allChapters) {
      for (const level of chapter.levels) {
        expect(() => adventureLevelSchema.parse(level)).not.toThrow();
        const { coup2, coup3 } = level.config;
        if (coup2 > 0 && coup3 > 0) {
          expect(coup3).toBeLessThan(coup2);
        }
      }
    }
  });

  it('describeObjective uses "en N coups maximum" and contains no "moins de"', async () => {
    await i18n.changeLanguage('fr');

    for (const chapter of [chapter1Data, chapter2Data]) {
      for (const level of chapter.levels) {
        const desc = describeObjective(level.config as unknown as LevelConfig);
        const translated = i18n.t(desc.translationKey, desc.params);

        expect(translated.toLowerCase()).not.toContain('moins de');
        if (level.number === 1) {
          expect(translated).toBe('Formez 1 carré en 4 coups maximum.');
        }
      }
    }

    await i18n.changeLanguage('en');
    const firstLevel = chapter1Data.levels[0];
    if (!firstLevel) throw new Error('Missing level 1 in chapter1Data');
    const level1En = describeObjective(firstLevel.config as unknown as LevelConfig);
    const translatedEn = i18n.t(level1En.translationKey, level1En.params);
    expect(translatedEn).toBe('Form 1 square in 4 turns maximum.');
    expect(translatedEn.toLowerCase()).not.toContain('fewer than');
  });
});
