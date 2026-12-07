import { describe, expect, it } from 'vitest';
import { executeBonus, initBonusSession } from '../bonuses/index.js';
import { parseLevelConfig } from '../config/index.js';
import { createPoint } from '../grid/index.js';
import { validateLevel } from '../tools/validator/index.js';
import { applyMove, createGame } from '../turn/index.js';

describe('Level 35-72 endgame & validator coherence', () => {
  it('wins Level 35 noConcede double-threat puzzle with Lock + 1 blocking move and loses on blunder', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      iaLevel: 3,
      coups: 1,
      victoryCondition: 'noConcede',
      bonusPolicy: { allowed: ['hint', 'lock'], gifted: { lock: 2 } },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 2 }, player: 'player2' },
        { point: { row: 2, col: 0 }, player: 'player2' },
        { point: { row: 1, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 3 }, player: 'player2' },
        { point: { row: 3, col: 1 }, player: 'player2' },
      ],
      stars: { metric: 'moves', two: 2, three: 1 },
    });
    const base = createGame(config);
    const bonus = initBonusSession(config, ['lock', null]);
    const locked = executeBonus(base, bonus, 'lock', { targetPoint: createPoint(2, 2) });
    expect(locked.success).toBe(true);

    const win = applyMove(locked.gameState, createPoint(3, 3));
    expect(win.state.endResult.isGameOver).toBe(true);
    expect(win.state.endResult.isVictory).toBe(true);
    expect(win.state.endResult.winner).toBe('player1');

    const blunder = applyMove(locked.gameState, createPoint(4, 4));
    expect(blunder.state.endResult.isGameOver).toBe(true);
    expect(blunder.state.endResult.isVictory).toBe(false);
    expect(blunder.state.endResult.winner).toBe('player2');
  });

  it('honors FAT totalPoint > 3 (Level 31 target = 4)', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      only: false,
      mode: 'fat',
      victoryCondition: 'fat',
      totalPoint: 4,
    });
    let state = createGame(config);
    const moves = [
      [0, 0],
      [6, 0],
      [0, 1],
      [6, 1],
      [1, 0],
      [6, 2],
      [1, 1],
      [0, 2],
      [6, 3],
      [1, 2],
      [0, 3],
      [6, 4],
      [1, 3],
    ];
    for (const [r, c] of moves) {
      if (state.endResult.isGameOver) break;
      state = applyMove(state, createPoint(r ?? 0, c ?? 0)).state;
    }
    expect(state.scores.player1).toBe(3);
    expect(state.endResult.isGameOver).toBe(false);
    state = applyMove(state, createPoint(0, 4)).state;
    state = applyMove(state, createPoint(6, 5)).state;
    state = applyMove(state, createPoint(1, 4)).state;
    expect(state.scores.player1).toBe(4);
    expect(state.endResult.isGameOver).toBe(true);
    expect(state.endResult.reason).toBe('fatReached');
    expect(state.endResult.isVictory).toBe(true);
  });

  it('prevents normal squares from short-circuiting capture, shape, or doubleSquare objectives', () => {
    const captureCfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 1,
      capture: { goldCount: 1 },
      modifiers: [{ type: 'gold', dots: [{ row: 4, col: 4 }] }],
    });
    let capState = createGame(captureCfg);
    for (const [r, c] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]) {
      capState = applyMove(capState, createPoint(r ?? 0, c ?? 0)).state;
    }
    expect(capState.scores.player1).toBe(1);
    expect(capState.endResult.isGameOver).toBe(false);

    const shapeCfg = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: true,
      totalPoint: 1,
      coups: 4,
      shape: { shape: 'size3', count: 1 },
    });
    let shpState = createGame(shapeCfg);
    for (const [r, c] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]) {
      shpState = applyMove(shpState, createPoint(r ?? 0, c ?? 0)).state;
    }
    expect(shpState.endResult.isGameOver).toBe(true);
    expect(shpState.endResult.isVictory).toBe(false);

    const doubleCfg = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: true,
      totalPoint: 2,
      coups: 2,
      doubleSquare: { count: 1 },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        { point: { row: 3, col: 3 }, player: 'player1' },
        { point: { row: 3, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 3 }, player: 'player1' },
      ],
    });
    let dblState = createGame(doubleCfg);
    dblState = applyMove(dblState, createPoint(1, 1)).state;
    dblState = applyMove(dblState, createPoint(4, 4)).state;
    expect(dblState.scores.player1).toBe(2);
    expect(dblState.endResult.isGameOver).toBe(true);
    expect(dblState.endResult.isVictory).toBe(false);
  });

  it('flags turnTimer configured without mode chronoTurn', () => {
    const invalid = parseLevelConfig({ nbRow: 7, nbCol: 7, turnTimer: 8 });
    const res = validateLevel(invalid);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'turnTimerMode')).toBe(true);
  });
});
