import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { validateLevel } from './levelValidator.js';

describe('Level Validator V2 Rules: Dots and Gifted', () => {
  describe('Rule: pointsInGrid', () => {
    it('accepts valid points within grid bounds with modifiers', () => {
      const cfg: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        inactiveDots: [{ row: 0, col: 0 }],
        preList: [{ point: { row: 1, col: 1 }, player: 'player1' }],
        pointToHit: { row: 2, col: 2 },
        modifiers: [
          { type: 'gold', dots: [{ row: 3, col: 3 }] },
          { type: 'tide', startsAtTurn: 5, everyTurns: 2, warnTurns: 1 },
        ],
      });
      const res = validateLevel(cfg);
      expect(res.issues.filter((i) => i.rule === 'pointsInGrid')).toHaveLength(0);
    });

    it('rejects points placed outside grid bounds', () => {
      const cfg = {
        nbRow: 5,
        nbCol: 5,
        inactiveDots: [{ row: 5, col: 2 }],
        pointToHit: { row: 2, col: -1 },
        modifiers: [{ type: 'gold', dots: [{ row: 10, col: 0 }] }],
      } as unknown as LevelConfig;
      const res = validateLevel(cfg);
      expect(res.issues.some((i) => i.rule === 'pointsInGrid')).toBe(true);
    });
  });

  describe('Rule: dotsOverlap', () => {
    it('rejects overlapping dots across inactive, preList, or modifiers', () => {
      const cfg: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        inactiveDots: [{ row: 2, col: 2 }],
        preList: [{ point: { row: 2, col: 2 }, player: 'player1' }],
      });
      const res = validateLevel(cfg);
      expect(res.issues.some((i) => i.rule === 'dotsOverlap')).toBe(true);
    });
  });

  describe('Rule: pureForbidsGifted', () => {
    it('accepts pure level with no gifted bonuses or empty gifted', () => {
      const cfg: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { pure: true, allowed: 'none' },
      });
      expect(validateLevel(cfg).issues.filter((i) => i.rule === 'pureForbidsGifted')).toHaveLength(
        0,
      );

      const cfgEmptyGifted: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { pure: true, allowed: 'none', gifted: { hint: 0 } },
      });
      expect(
        validateLevel(cfgEmptyGifted).issues.filter((i) => i.rule === 'pureForbidsGifted'),
      ).toHaveLength(0);
    });

    it('rejects pure level with gifted bonuses as record or array', () => {
      const cfgRecord: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { pure: true, allowed: 'none', gifted: { hint: 1 } },
      });
      expect(validateLevel(cfgRecord).issues.some((i) => i.rule === 'pureForbidsGifted')).toBe(
        true,
      );

      const cfgArray = {
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { pure: true, allowed: 'none', gifted: ['hint'] },
      } as unknown as LevelConfig;
      expect(validateLevel(cfgArray).issues.some((i) => i.rule === 'pureForbidsGifted')).toBe(true);
    });
  });
});
