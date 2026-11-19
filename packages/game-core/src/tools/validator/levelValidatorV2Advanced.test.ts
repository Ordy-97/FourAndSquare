import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { validateLevel } from './levelValidator.js';

describe('Level Validator V2 Rules: Advanced', () => {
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
