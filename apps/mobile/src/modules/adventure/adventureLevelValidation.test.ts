import { describe, expect, it } from 'vitest';
import i18n from 'i18next';
import type { LevelConfig } from '@fourandsquare/game-core';
import { validateLevel } from '@fourandsquare/game-core';
import { adventureLevelSchema } from './model/schema.js';
import chapter1Data from './data/chapter-1.json';
import chapter2Data from './data/chapter-2.json';
import chapter3Data from './data/chapter-3.json';
import chapter4Data from './data/chapter-4.json';
import chapter5Data from './data/chapter-5.json';
import chapter6Data from './data/chapter-6.json';
import chapter7Data from './data/chapter-7.json';
import chapter8Data from './data/chapter-8.json';
import { describeObjective } from './services/objective.js';
import '../../shared/i18n/index.js';

describe('Adventure Level Validation - Star Criteria & Objectives', () => {
  it('enforces schema rule for star ordering: moves/seconds three < two, margin three > two', () => {
    const baseConfig = {
      id: 'lvl-test',
      number: 1,
      chapterId: 'chap-1',
      nameKey: 'adventure.levels.1.name',
      config: {
        nbRow: 4,
        nbCol: 4,
        stars: { metric: 'moves', two: 6, three: 4 },
      },
    };
    expect(() => adventureLevelSchema.parse(baseConfig)).not.toThrow();

    const equalMoves = {
      ...baseConfig,
      config: { ...baseConfig.config, stars: { metric: 'moves', two: 6, three: 6 } },
    };
    expect(() => adventureLevelSchema.parse(equalMoves)).toThrow();

    const marginValid = {
      ...baseConfig,
      config: {
        ...baseConfig.config,
        victoryCondition: 'maxSquares',
        stars: { metric: 'margin', two: 2, three: 5 },
      },
    };
    expect(() => adventureLevelSchema.parse(marginValid)).not.toThrow();

    const marginInverted = {
      ...baseConfig,
      config: {
        ...baseConfig.config,
        victoryCondition: 'maxSquares',
        stars: { metric: 'margin', two: 5, three: 2 },
      },
    };
    expect(() => adventureLevelSchema.parse(marginInverted)).toThrow();
  });

  it('runs LevelValidator on all chapter JSONs and passes with zero defects', () => {
    const chapters = [
      chapter1Data,
      chapter2Data,
      chapter3Data,
      chapter4Data,
      chapter5Data,
      chapter6Data,
      chapter7Data,
      chapter8Data,
    ];

    for (const chapter of chapters) {
      const allIssues = chapter.levels.flatMap((lvl) => {
        const res = validateLevel(lvl.config as unknown as LevelConfig, {
          id: lvl.id,
          number: lvl.number,
          rawConfig: lvl.config as Record<string, unknown>,
        });
        return res.issues;
      });

      expect(allIssues).toHaveLength(0);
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
    const parsedLevel1 = adventureLevelSchema.parse(level1);
    expect(parsedLevel1.config.coups).toBeUndefined();

    const level4 = chapter1Data.levels[3];
    const parsedLevel4 = adventureLevelSchema.parse(level4);
    expect(parsedLevel4.config.coups).toBe(1);
  });

  it('describeObjective uses "en N coups maximum" and contains no "moins de"', async () => {
    await i18n.changeLanguage('fr');
    for (const chapter of [chapter1Data, chapter2Data, chapter3Data]) {
      for (const level of chapter.levels) {
        const desc = describeObjective(level.config as unknown as LevelConfig);
        const translated = i18n.t(desc.translationKey, desc.params);
        expect(translated.toLowerCase()).not.toContain('moins de');
        if (level.number === 1) {
          expect(translated).toBe('Formez 1 carré pour terminer le niveau.');
        }
      }
    }
  });

  it('enforces min iaLevel 3, iaLevel 6 only for level 22, and [3, 5] for levels 1-21', () => {
    const allLevels = [...chapter1Data.levels, ...chapter2Data.levels, ...chapter3Data.levels];
    for (const lvl of allLevels) {
      if (!lvl.config.only) {
        expect(lvl.config.iaLevel).toBeGreaterThanOrEqual(3);
        const maxAllowed = lvl.number === 22 ? 6 : 5;
        expect(lvl.config.iaLevel).toBeLessThanOrEqual(maxAllowed);
        if (lvl.number === 22) expect(lvl.config.iaLevel).toBe(6);
      }
    }
  });

  it('enforces AI styles variety in chapters 2 and 3', () => {
    const ch2Styles = new Set(
      chapter2Data.levels.filter((l) => !l.config.only).map((l) => l.config.aiStyle ?? 'balanced'),
    );
    expect(ch2Styles.has('balanced') && ch2Styles.has('blocker')).toBe(true);
    expect(ch2Styles.has('racer')).toBe(true);

    const ch3Styles = new Set(
      chapter3Data.levels.filter((l) => !l.config.only).map((l) => l.config.aiStyle ?? 'balanced'),
    );
    expect(ch3Styles.has('balanced') && ch3Styles.has('blocker')).toBe(true);
    expect(ch3Styles.has('racer')).toBe(true);
  });
});
