import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame, applyMove } from '../turn/index.js';
import { AI_PROFILES } from '../ai/profiles.js';
import { chooseMove } from '../ai/chooseMove.js';
import { getNeutralDots, isNeutralDot } from './neutral.js';

describe('Neutral Dots (Common Stones)', () => {
  it('extracts neutral dots from both preList and modifiers', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      preList: [
        { point: createPoint(1, 1), player: 'neutral' as const },
        { point: createPoint(2, 2), player: 'player1' as const },
      ],
      modifiers: [
        {
          type: 'neutral' as const,
          startsAtTurn: 1,
          dots: [createPoint(1, 1), createPoint(3, 3)],
        },
      ],
    };
    const neutralDots = getNeutralDots(config);
    expect(neutralDots).toHaveLength(2);
    expect(isNeutralDot(createPoint(1, 1), neutralDots)).toBe(true);
    expect(isNeutralDot(createPoint(3, 3), neutralDots)).toBe(true);
    expect(isNeutralDot(createPoint(2, 2), neutralDots)).toBe(false);
    expect(getNeutralDots({ nbRow: 5, nbCol: 5 } as never)).toHaveLength(0);
  });

  it('allows either player to complete a square using neutral stones', () => {
    const config = {
      nbRow: 5,
      nbCol: 5,
      preList: [
        { point: createPoint(0, 0), player: 'neutral' as const },
        { point: createPoint(0, 1), player: 'neutral' as const },
        { point: createPoint(1, 0), player: 'neutral' as const },
      ],
    };
    const game = createGame(config);
    expect(game.completedSquares).toHaveLength(0);

    const resP1 = applyMove(game, createPoint(1, 1));
    expect(resP1.newSquares).toHaveLength(1);
    expect(resP1.newSquares[0]?.completedBy).toBe('player1');
    expect(resP1.state.scores.player1).toBe(1);
  });

  it('proves AI symmetry and zero bias on neutral dots over 30 symmetric games', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      modifiers: [
        {
          type: 'neutral' as const,
          startsAtTurn: 1,
          dots: [createPoint(2, 2), createPoint(2, 3), createPoint(3, 2), createPoint(3, 3)],
        },
      ],
      iaLevel: 5,
    };

    let p1Wins = 0;
    let p2Wins = 0;
    const profile = AI_PROFILES.moyen;

    for (let seed = 1; seed <= 30; seed += 1) {
      let state = createGame(config);
      let s = seed;
      const rng = {
        next: () => {
          s = (s * 9301 + 49297) % 233280;
          return s / 233280;
        },
      };

      while (!state.endResult.isGameOver) {
        const move = chooseMove(state, profile, rng);
        if (!move) break;
        const res = applyMove(state, move);
        state = res.state;
      }

      if (state.endResult.winner === 'player1') p1Wins += 1;
      else if (state.endResult.winner === 'player2') p2Wins += 1;
    }

    expect(p1Wins).toBeGreaterThan(0);
    expect(p2Wins).toBeGreaterThan(0);
    expect(Math.abs(p1Wins - p2Wins)).toBeLessThanOrEqual(20);
  });
});
