import { describe, expect, it } from 'vitest';
import { applyMove, createGame, parseLevelConfig } from '../index.js';
import type { GameState } from '../index.js';
import { detectMotifs } from './detectMotifs.js';

describe('detectMotifs — wall, cool, gold, comeback, and localPlayer', () => {
  it('detects wall when blocking 3 opponent squares in one match', () => {
    const cfg = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: false,
      iaLevel: 1,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 4 }, player: 'player2' },
        { point: { row: 0, col: 5 }, player: 'player2' },
        { point: { row: 1, col: 4 }, player: 'player2' },
        { point: { row: 4, col: 0 }, player: 'player2' },
        { point: { row: 4, col: 1 }, player: 'player2' },
        { point: { row: 5, col: 0 }, player: 'player2' },
      ],
    });
    const history: GameState[] = [];
    let state = createGame(cfg);
    for (const pt of [
      { row: 1, col: 1 },
      { row: 1, col: 5 },
      { row: 5, col: 1 },
    ]) {
      const p1Turn = { ...state, activePlayer: 'player1' as const };
      history.push(p1Turn);
      state = applyMove(p1Turn, pt).state;
    }
    expect(detectMotifs(history, state).map((m) => m.motifId)).toContain('wall');
  });

  it('detects cool on victory without bonus and suppresses it when bonusUsed is non-empty', () => {
    const cfg = parseLevelConfig({ nbRow: 4, nbCol: 4, only: true, totalPoint: 1 });
    const s0 = createGame(cfg);
    let state = applyMove(s0, { row: 0, col: 0 }).state;
    state = applyMove(state, { row: 0, col: 1 }).state;
    state = applyMove(state, { row: 1, col: 0 }).state;
    state = applyMove(state, { row: 1, col: 1 }).state;

    expect(detectMotifs([], state, { bonusUsed: [] }).map((m) => m.motifId)).toContain('cool');
    expect(detectMotifs([], state, { bonusUsed: ['hint'] }).map((m) => m.motifId)).not.toContain(
      'cool',
    );
  });

  it('detects gold when capturing 3+ gold dots and comeback on winning from 2+ deficit', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      iaLevel: 1,
      totalPoint: 3,
      modifiers: [
        {
          type: 'gold',
          dots: [
            { row: 0, col: 0 },
            { row: 0, col: 1 },
            { row: 0, col: 2 },
          ],
        },
      ],
    });
    const base = createGame(cfg);
    const trailing: GameState = {
      ...base,
      scores: { player1: 0, player2: 2 },
    };
    const wonFinal: GameState = {
      ...base,
      scores: { player1: 4, player2: 2 },
      capturedGold: {
        player1: [
          { row: 0, col: 0 },
          { row: 0, col: 1 },
          { row: 0, col: 2 },
        ],
        player2: [],
      },
      endResult: {
        isGameOver: true,
        isVictory: true,
        winner: 'player1',
        reason: 'targetScoreReached',
      },
    };

    const ids = detectMotifs([{ stateBefore: trailing, move: { row: 4, col: 4 } }], wonFinal).map(
      (m) => m.motifId,
    );
    expect(ids).toContain('gold');
    expect(ids).toContain('comeback');
  });

  it('credits only localPlayer moves in 2-player matches', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      iaLevel: 1,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 4 }, player: 'player2' },
        { point: { row: 4, col: 0 }, player: 'player2' },
      ],
    });
    const s0 = { ...createGame(cfg), activePlayer: 'player2' as const };
    const r = applyMove(s0, { row: 4, col: 4 });
    expect(detectMotifs([s0], r.state, { localPlayer: 'player1' })).toEqual([]);
    expect(detectMotifs([s0], r.state, { localPlayer: 'player2' }).map((m) => m.motifId)).toContain(
      'giant',
    );
  });
});
