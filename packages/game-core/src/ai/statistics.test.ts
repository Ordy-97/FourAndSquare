import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame } from '../turn/index.js';
import type { RandomPort } from '../types.js';
import { chooseMove } from './chooseMove.js';
import {
  AI_PROFILE_BEGINNER,
  AI_PROFILE_BEGINNER_EASY,
  AI_PROFILE_EASY,
  AI_PROFILE_EASY_BEGINNER,
  AI_PROFILE_EASY_MOYEN,
  AI_PROFILE_HARD,
  AI_PROFILE_MOYEN,
  AI_PROFILE_MOYEN_HARD,
} from './profiles.js';

function createLcgRandom(seed: number): RandomPort {
  let state = seed;
  return {
    next(): number {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    },
  };
}

describe('AI statistical tests (2000 turns with fixed-seed RNG)', () => {
  const TURNS = 2000;
  const MARGIN = 0.05; // ±5 percentage points

  it('measures observed attack rates within target ±5 points', () => {
    // Attack scenario: P2 can close (0,0)-(1,1) at (1,1). Multiple other empty dots exist.
    const game = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [
        { point: createPoint(0, 0), player: 'player2' },
        { point: createPoint(0, 1), player: 'player2' },
        { point: createPoint(1, 0), player: 'player2' },
      ],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const attackProfiles = [
      AI_PROFILE_BEGINNER, // 20%
      AI_PROFILE_BEGINNER_EASY, // 50%
      AI_PROFILE_EASY_BEGINNER, // 70%
      AI_PROFILE_EASY, // 85%
      AI_PROFILE_EASY_MOYEN, // 95%
      AI_PROFILE_HARD, // 100%
    ];

    for (const profile of attackProfiles) {
      const random = createLcgRandom(123456789);
      let attackCount = 0;
      for (let t = 0; t < TURNS; t += 1) {
        const move = chooseMove(aiState, profile, random);
        if (move?.row === 1 && move.col === 1) {
          attackCount += 1;
        }
      }
      const observed = attackCount / TURNS;
      expect(observed).toBeGreaterThanOrEqual(profile.attackRate - MARGIN);
      expect(observed).toBeLessThanOrEqual(Math.min(1.0, profile.attackRate + MARGIN));
    }
  });

  it('measures observed defense rates within target ±5 points', () => {
    // Defense scenario: P1 threatens to close (0,0)-(1,1) at (1,1). No win for P2.
    const game = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [
        { point: createPoint(0, 0), player: 'player1' },
        { point: createPoint(0, 1), player: 'player1' },
        { point: createPoint(1, 0), player: 'player1' },
      ],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const defenseProfiles = [
      AI_PROFILE_BEGINNER, // 0%
      AI_PROFILE_BEGINNER_EASY, // 25%
      AI_PROFILE_EASY_BEGINNER, // 40%
      AI_PROFILE_EASY, // 60%
      AI_PROFILE_EASY_MOYEN, // 75%
      AI_PROFILE_MOYEN, // 85%
      AI_PROFILE_MOYEN_HARD, // 95%
      AI_PROFILE_HARD, // 100%
    ];

    for (const profile of defenseProfiles) {
      const random = createLcgRandom(987654321);
      let defenseCount = 0;
      for (let t = 0; t < TURNS; t += 1) {
        const move = chooseMove(aiState, profile, random);
        if (move?.row === 1 && move.col === 1) {
          defenseCount += 1;
        }
      }
      const observed = defenseCount / TURNS;
      expect(observed).toBeGreaterThanOrEqual(Math.max(0.0, profile.defenseRate - MARGIN));
      expect(observed).toBeLessThanOrEqual(Math.min(1.0, profile.defenseRate + MARGIN));
    }
  });

  it('verifies pity timer defenseMalus (0.15) over 2000 turns', () => {
    const game = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [
        { point: createPoint(0, 0), player: 'player1' },
        { point: createPoint(0, 1), player: 'player1' },
        { point: createPoint(1, 0), player: 'player1' },
      ],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const random = createLcgRandom(456789123);
    const profile = AI_PROFILE_EASY; // 60% base defense
    const malus = 0.15; // Target is 45%
    let defenseCount = 0;

    for (let t = 0; t < TURNS; t += 1) {
      const move = chooseMove(aiState, profile, random, { defenseMalus: malus });
      if (move?.row === 1 && move.col === 1) {
        defenseCount += 1;
      }
    }

    const observed = defenseCount / TURNS;
    const target = profile.defenseRate - malus; // 0.45
    expect(observed).toBeGreaterThanOrEqual(target - MARGIN);
    expect(observed).toBeLessThanOrEqual(target + MARGIN);
  });
});
