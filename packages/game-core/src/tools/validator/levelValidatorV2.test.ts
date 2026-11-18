import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { validateLevel } from './levelValidator.js';

describe('Level Validator V2 Rules', () => {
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

  describe('Rule: tideReachability', () => {
    it('validates reachable targets and rejects unreachable targets', () => {
      const cfgPointToHit: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        pointToHit: { row: 0, col: 0 },
        modifiers: [{ type: 'tide', startsAtTurn: 1, everyTurns: 1, warnTurns: 1 }],
      });
      expect(validateLevel(cfgPointToHit).issues.some((i) => i.rule === 'tideReachability')).toBe(
        true,
      );

      const cfgCapture: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        capture: { goldCount: 1 },
        modifiers: [
          { type: 'gold', dots: [{ row: 0, col: 0 }] },
          { type: 'tide', startsAtTurn: 1, everyTurns: 1, warnTurns: 1 },
        ],
      });
      expect(validateLevel(cfgCapture).issues.some((i) => i.rule === 'tideReachability')).toBe(
        true,
      );

      const cfgReachable: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        pointToHit: { row: 2, col: 2 },
        modifiers: [{ type: 'tide', startsAtTurn: 5, everyTurns: 2, warnTurns: 1 }],
      });
      expect(
        validateLevel(cfgReachable).issues.filter((i) => i.rule === 'tideReachability'),
      ).toHaveLength(0);
    });
  });

  describe('Rule: puzzleGreedy', () => {
    const referencePuzzle: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 3,
      victoryCondition: 'targetScore',
      stars: { metric: 'moves', two: 5, three: 3 },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 3 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
        { point: { row: 2, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 4 }, player: 'player1' },
        { point: { row: 3, col: 0 }, player: 'player1' },
        { point: { row: 4, col: 1 }, player: 'player1' },
        { point: { row: 4, col: 2 }, player: 'player1' },
      ],
    });

    it('validates puzzle where optimum < greedyMoves', () => {
      expect(validateLevel(referencePuzzle, { pacing: 'puzzle' }).issues).toHaveLength(0);
    });

    it('flags unplayable puzzle or when optimum >= greedy', () => {
      const unplayable = { ...referencePuzzle, totalPoint: 99 };
      expect(
        validateLevel(unplayable, { pacing: 'puzzle' }).issues.some(
          (i) => i.rule === 'puzzleGreedy',
        ),
      ).toBe(true);

      const greedyEqualsOptimum: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        only: true,
        totalPoint: 1,
        victoryCondition: 'targetScore',
        preList: [
          { point: { row: 0, col: 0 }, player: 'player1' },
          { point: { row: 0, col: 1 }, player: 'player1' },
          { point: { row: 1, col: 0 }, player: 'player1' },
        ],
      });
      expect(
        validateLevel(greedyEqualsOptimum, { pacing: 'puzzle' }).issues.some(
          (i) => i.rule === 'puzzleGreedy',
        ),
      ).toBe(true);
    });
  });
});
