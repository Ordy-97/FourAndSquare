import { describe, expect, it } from 'vitest';
import { createGrid, isCellFree, setCell } from '../grid/index.js';
import { applyMove, createGame, legalMoves } from '../turn/index.js';
import { chooseMove } from './chooseMove.js';
import { AI_PROFILES, AI_PROFILE_HARD, AI_PROFILE_MOYEN_HARD } from './profiles.js';
import { AI_PROFILE_KEYS } from './types.js';

function createLcg(seed: number) {
  let s = seed >>> 0;
  return {
    next: () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}

describe('AI robustness and performance', () => {
  it('returns null on a full grid without crashing', () => {
    let grid = createGrid(2, 2);
    grid = setCell(grid, { row: 0, col: 0 }, 'player1');
    grid = setCell(grid, { row: 0, col: 1 }, 'player2');
    grid = setCell(grid, { row: 1, col: 0 }, 'player2');
    grid = setCell(grid, { row: 1, col: 1 }, 'player1');
    const base = createGame({ nbRow: 2, nbCol: 2 });
    const fullState = { ...base, grid };
    const move = chooseMove(fullState, AI_PROFILE_HARD, { next: () => 0.5 });
    expect(move).toBeNull();
  });

  it('returns null when game is over or no legal moves exist', () => {
    const state = createGame({
      nbRow: 2,
      nbCol: 2,
      inactiveDots: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
        { row: 1, col: 1 },
      ],
    });
    expect(legalMoves(state)).toHaveLength(0);
    const move = chooseMove(state, AI_PROFILE_HARD, { next: () => 0.5 });
    expect(move).toBeNull();
  });

  function generateRandomGameState(rng: { next: () => number }) {
    const dimA = 3 + Math.floor(rng.next() * 5);
    const dimB = 3 + Math.floor(rng.next() * 5);
    const rows = Math.max(dimA, dimB);
    const cols = Math.min(dimA, dimB);
    const totalCells = rows * cols;
    const numInactive = Math.floor(rng.next() * Math.min(3, totalCells));
    const inactives = Array.from({ length: numInactive }, () => ({
      row: Math.floor(rng.next() * rows),
      col: Math.floor(rng.next() * cols),
    }));

    let state = createGame({ nbRow: rows, nbCol: cols, inactiveDots: inactives });
    const movesToPlay = Math.floor(rng.next() * (totalCells - numInactive));

    for (let m = 0; m < movesToPlay && !state.endResult.isGameOver; m++) {
      const available = legalMoves(state);
      if (available.length === 0) break;
      const pt = available[Math.floor(rng.next() * available.length)];
      if (pt) state = applyMove(state, pt).state;
    }
    return state;
  }

  it('never returns an occupied or inactive dot across 1000 random board states', () => {
    const rng = createLcg(9999);

    for (let i = 0; i < 1000; i++) {
      const state = generateRandomGameState(rng);
      const tierKey = AI_PROFILE_KEYS[i % AI_PROFILE_KEYS.length] ?? 'hard';
      const move = chooseMove(state, AI_PROFILES[tierKey], rng);

      if (state.endResult.isGameOver || legalMoves(state).length === 0) {
        expect(move).toBeNull();
      } else {
        expect(move).not.toBeNull();
        if (move) expect(isCellFree(state.grid, move)).toBe(true);
      }
    }
  });

  it('chooses move on half-filled 9x9 board in under 50 ms for hard and moyen-hard', () => {
    let state = createGame({ nbRow: 9, nbCol: 9 });
    let moves = 0;
    for (let r = 0; r < 9 && moves < 40; r++) {
      for (let c = 0; c < 9 && moves < 40; c++) {
        if ((r + c) % 2 === 0) {
          state = applyMove(state, { row: r, col: c }).state;
          moves++;
        }
      }
    }

    const rng = createLcg(12345);
    chooseMove(state, AI_PROFILE_HARD, rng);

    let hardElapsed = Infinity;
    let hardMove = null;
    for (let i = 0; i < 3; i++) {
      const start = performance.now();
      hardMove = chooseMove(state, AI_PROFILE_HARD, rng);
      hardElapsed = Math.min(hardElapsed, performance.now() - start);
    }

    let moyenHardElapsed = Infinity;
    let moyenHardMove = null;
    for (let i = 0; i < 3; i++) {
      const start = performance.now();
      moyenHardMove = chooseMove(state, AI_PROFILE_MOYEN_HARD, rng);
      moyenHardElapsed = Math.min(moyenHardElapsed, performance.now() - start);
    }

    expect(hardMove).not.toBeNull();
    expect(moyenHardMove).not.toBeNull();
    expect(hardElapsed).toBeLessThan(50);
    expect(moyenHardElapsed).toBeLessThan(50);
  });
});
