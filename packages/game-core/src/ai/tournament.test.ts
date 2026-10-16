import { describe, expect, it } from 'vitest';
import { applyMove, createGame } from '../turn/index.js';
import type { RandomPort } from '../types.js';
import { createAi } from './createAi.js';
import { AI_PROFILES } from './profiles.js';
import { AI_PROFILE_KEYS } from './types.js';

function createDeterministicRng(seed: number): RandomPort {
  let s = seed >>> 0;
  return {
    next: () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}

function resolveOutcome(
  winner: string | null | undefined,
  higherIsP1: boolean,
): 'higher' | 'lower' | 'draw' {
  if (winner === 'draw') return 'draw';
  const higherWon = (higherIsP1 && winner === 'player1') || (!higherIsP1 && winner === 'player2');
  return higherWon ? 'higher' : 'lower';
}

function runTournamentMatch(
  higherKey: (typeof AI_PROFILE_KEYS)[number],
  lowerKey: (typeof AI_PROFILE_KEYS)[number],
  higherIsP1: boolean,
  rng: RandomPort,
): 'higher' | 'lower' | 'draw' {
  const pHigher = AI_PROFILES[higherKey];
  const pLower = AI_PROFILES[lowerKey];
  const ai1 = createAi(higherIsP1 ? pHigher : pLower, rng);
  const ai2 = createAi(higherIsP1 ? pLower : pHigher, rng);

  let state = createGame({ nbRow: 6, nbCol: 6 });
  let isExtraTurn = false;

  while (!state.endResult.isGameOver) {
    const activeAi = state.activePlayer === 'player1' ? ai1 : ai2;
    const move = activeAi.chooseMove(state, { isExtraTurn });
    expect(move).not.toBeNull();
    if (!move) break;
    const res = applyMove(state, move);
    state = res.state;
    isExtraTurn = res.extraTurn;
  }

  expect(state.endResult.isGameOver).toBe(true);
  return resolveOutcome(state.endResult.winner, higherIsP1);
}

describe('AI adjacent tiers tournament on 6x6 board', () => {
  const rng = createDeterministicRng(1337);

  for (let i = 0; i < AI_PROFILE_KEYS.length - 1; i++) {
    const lowerKey = AI_PROFILE_KEYS[i];
    const higherKey = AI_PROFILE_KEYS[i + 1];
    if (!lowerKey || !higherKey) continue;

    it(`${higherKey} dominates ${lowerKey} over 60 games`, () => {
      let higherWins = 0;
      let lowerWins = 0;
      let draws = 0;

      for (let g = 0; g < 60; g++) {
        const higherIsP1 = g % 2 === 0;
        const outcome = runTournamentMatch(higherKey, lowerKey, higherIsP1, rng);
        if (outcome === 'higher') higherWins++;
        else if (outcome === 'lower') lowerWins++;
        else draws++;
      }

      const decisive = higherWins + lowerWins;
      expect(decisive).toBeGreaterThan(0);
      const winRate = higherWins / decisive;
      expect(winRate).toBeGreaterThan(0.5);
      expect(higherWins + lowerWins + draws).toBe(60);
    });
  }
});
