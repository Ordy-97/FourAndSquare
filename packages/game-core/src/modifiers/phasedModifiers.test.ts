import { describe, it, expect } from 'vitest';
import { parseLevelConfig } from '../config/levelConfig.js';
import { createGrid, createPoint } from '../grid/index.js';
import { createGame, applyMove } from '../turn/index.js';
import {
  computeLevelPhase,
  getActiveGoldDots,
  resolveInitialGoldDots,
  updateGoldDotsAtTurn,
} from './phasedModifiers.js';
import { computeTideStatus } from './tide.js';

describe('Modifiers: phased activation (startsAtTurn)', () => {
  it('computes level phase correctly based on unique modifier start turns', () => {
    expect(computeLevelPhase(parseLevelConfig({ nbRow: 5, nbCol: 5 }), 1)).toBeNull();

    const single = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'gold', startsAtTurn: 1, dots: [createPoint(1, 1)] }],
    });
    expect(computeLevelPhase(single, 1)).toBeNull();

    const threePhase = parseLevelConfig({
      nbRow: 9,
      nbCol: 9,
      modifiers: [
        { type: 'neutral', startsAtTurn: 1, dots: [createPoint(2, 2)] },
        {
          type: 'gold',
          startsAtTurn: 11,
          count: 2,
          candidates: [createPoint(3, 3), createPoint(5, 5)],
        },
        { type: 'tide', startsAtTurn: 21, everyTurns: 5, warnTurns: 1 },
      ],
    });

    const cases = [
      [1, 1],
      [10, 1],
      [11, 2],
      [20, 2],
      [21, 3],
      [35, 3],
    ] as const;
    for (const [turn, phaseNumber] of cases) {
      expect(computeLevelPhase(threePhase, turn)).toEqual({ phaseNumber, totalPhases: 3 });
    }
  });

  it('getActiveGoldDots returns activeGoldDots or falls back to config gold dots', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'gold', dots: [createPoint(1, 1)] }],
    });
    const baseState = {
      config,
      grid: createGrid(5, 5),
      scores: { player1: 0, player2: 0 },
      movesCount: 0,
      completedSquares: [],
      activePlayer: 'player1' as const,
      endResult: { isGameOver: false },
      turnHistory: [],
    };
    expect(getActiveGoldDots(baseState)).toEqual([{ row: 1, col: 1 }]);
    expect(getActiveGoldDots({ ...baseState, activeGoldDots: [createPoint(2, 2)] })).toEqual([
      { row: 2, col: 2 },
    ]);
  });

  it('resolveInitialGoldDots handles static dots, candidates and non-gold modifiers', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [
        { type: 'ice', dots: [createPoint(0, 0)] },
        { type: 'gold', dots: [createPoint(1, 1)] },
        { type: 'gold', startsAtTurn: 10, dots: [createPoint(2, 2)] },
      ],
    });
    const dots = resolveInitialGoldDots(config, createGrid(5, 5));
    expect(dots).toEqual([{ row: 1, col: 1 }]);

    const candConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [
        {
          type: 'gold',
          startsAtTurn: 1,
          count: 1,
          candidates: [createPoint(2, 2), createPoint(2, 3)],
        },
      ],
    });
    const candDots = resolveInitialGoldDots(candConfig, createGrid(5, 5));
    expect(candDots).toEqual([{ row: 2, col: 2 }]);
  });

  it('resolves initial gold dots and activates candidates when turn threshold is reached', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      only: true,
      modifiers: [
        {
          type: 'gold',
          startsAtTurn: 2,
          count: 1,
          candidates: [createPoint(3, 3), createPoint(3, 4)],
        },
      ],
    });

    const game = createGame(config);
    expect(game.activeGoldDots).toEqual([]);

    const res1 = applyMove(game, createPoint(0, 0));
    expect(res1.state.activeGoldDots).toEqual([{ row: 3, col: 3 }]);
    expect(res1.newGoldDots).toHaveLength(1);

    const res2 = applyMove(res1.state, createPoint(0, 1));
    expect(res2.state.activeGoldDots).toEqual([{ row: 3, col: 3 }]);
    expect(res2.newGoldDots).toBeUndefined();
  });

  it('updateGoldDotsAtTurn activates static gold dots on specified turn', () => {
    const config = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      modifiers: [{ type: 'gold', startsAtTurn: 3, dots: [createPoint(2, 2), createPoint(3, 3)] }],
    });
    const emptyGrid = createGrid(6, 6);
    const before = updateGoldDotsAtTurn(config, emptyGrid, [], 2);
    expect(before.activeGoldDots).toEqual([]);
    expect(before.newGoldDots).toEqual([]);

    const atTurn3 = updateGoldDotsAtTurn(config, emptyGrid, [], 3);
    expect(atTurn3.activeGoldDots).toEqual([
      { row: 2, col: 2 },
      { row: 3, col: 3 },
    ]);
    expect(atTurn3.newGoldDots).toEqual([
      { row: 2, col: 2 },
      { row: 3, col: 3 },
    ]);
  });

  it('delays tide warning and extinction until startsAtTurn', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'tide', startsAtTurn: 5, everyTurns: 2, warnTurns: 1 }],
    });

    const statusTurn1 = computeTideStatus(config, 0, 0, 1);
    expect(statusTurn1?.turnsUntilNext).toBeNull();
    expect(statusTurn1?.isWarning).toBe(false);

    const statusTurn5 = computeTideStatus(config, 0, 0, 5);
    expect(statusTurn5?.turnsUntilNext).toBe(2);
  });
});
