import { describe, expect, it } from 'vitest';
import i18n from 'i18next';
import type { LevelConfig } from '@fourandsquare/game-core';
import { validateLevel } from '@fourandsquare/game-core';
import { adventureLevelSchema, TEMPORARY_EXCLUDED_CHAPTERS } from './model/schema.js';
import chapter1Data from './data/chapter-1.json';
import chapter2Data from './data/chapter-2.json';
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

  it('runs LevelValidator on all chapter JSONs and passes for non-excluded chapters', () => {
    const chapters = [chapter1Data, chapter2Data];

    for (const chapter of chapters) {
      const isExcluded = TEMPORARY_EXCLUDED_CHAPTERS.includes(chapter.id);
      const allIssues = chapter.levels.flatMap((lvl) => {
        const res = validateLevel(lvl.config as unknown as LevelConfig, {
          id: lvl.id,
          number: lvl.number,
          rawConfig: lvl.config as Record<string, unknown>,
        });
        return res.issues;
      });

      if (!isExcluded) {
        expect(allIssues).toHaveLength(0);
      } else {
        expect(allIssues.length).toBeGreaterThan(0);
        // Log chapter defects to prove them as requested by spec
        console.log(`\n=== Level Validator Defects Output for ${chapter.id} ===`);
        for (const issue of allIssues) {
          console.log(
            `  - [Rule ${issue.rule}] Level ${issue.levelNumber} (${issue.levelId}): ${issue.message}`,
          );
        }
        expect(allIssues.some((i) => i.rule === 'minPoints')).toBe(true);
        expect(allIssues.some((i) => i.rule === 'movesCeiling')).toBe(true);
        expect(allIssues.some((i) => i.rule === 'iaLevel')).toBe(true);
        expect(allIssues.some((i) => i.rule === 'secondsCoherence')).toBe(true);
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
    const parsedLevel1 = adventureLevelSchema.parse(level1);
    expect(parsedLevel1.config.coups).toBeUndefined();

    const level4 = chapter1Data.levels[3];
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
  });
});
