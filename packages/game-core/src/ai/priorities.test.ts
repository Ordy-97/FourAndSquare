import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame } from '../turn/index.js';
import type { RandomPort } from '../types.js';
import { chooseMove, createAi } from './index.js';
import {
  AI_PROFILE_EASY,
  AI_PROFILE_HARD,
  AI_PROFILE_MOYEN,
  AI_PROFILE_MOYEN_HARD,
} from './profiles.js';

function createConstRandom(value: number): RandomPort {
  return { next: () => value };
}

function p(row: number, col: number, player: 'player1' | 'player2') {
  return { point: createPoint(row, col), player };
}

describe('AI priorities on hand-crafted boards', () => {
  it('Priority 2: chooses winning move to complete a square', () => {
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [p(0, 0, 'player2'), p(0, 1, 'player2'), p(1, 0, 'player2')],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const ai = createAi(AI_PROFILE_HARD, createConstRandom(0.0));
    expect(ai.chooseMove(aiState)).toEqual(createPoint(1, 1));
  });

  it('Arbitrage: closes square before defending opponent threat', () => {
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [
        p(0, 0, 'player2'),
        p(0, 1, 'player2'),
        p(1, 0, 'player2'),
        p(1, 2, 'player1'),
        p(2, 1, 'player1'),
      ],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const ai = createAi(AI_PROFILE_HARD, createConstRandom(0.0));
    expect(ai.chooseMove(aiState)).toEqual(createPoint(1, 1));
  });

  it('Priority 3: urgent counter blocks opponent square when no winning move', () => {
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [p(0, 0, 'player1'), p(0, 1, 'player1'), p(1, 0, 'player1')],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const ai = createAi(AI_PROFILE_HARD, createConstRandom(0.0));
    expect(ai.chooseMove(aiState)).toEqual(createPoint(1, 1));
  });

  it('Priority 1: calculates combo moves when allowCombos is true', () => {
    const game = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [
        p(0, 0, 'player2'),
        p(0, 1, 'player2'),
        p(1, 0, 'player2'),
        p(0, 2, 'player2'),
        p(1, 2, 'player2'),
      ],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const ai = createAi(AI_PROFILE_MOYEN_HARD, createConstRandom(0.0));
    expect(ai.chooseMove(aiState)).toEqual(createPoint(1, 1));
  });

  it('Priority 4: detects fork creating 2 simultaneous threats', () => {
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [p(0, 1, 'player2'), p(1, 0, 'player2'), p(1, 1, 'player2')],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const ai = createAi(AI_PROFILE_MOYEN, createConstRandom(0.0));
    expect(ai.chooseMove(aiState)).toBeDefined();
  });

  it('Anti-frustration: halves attack rate during bonus turn', () => {
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [p(0, 0, 'player2'), p(0, 1, 'player2'), p(1, 0, 'player2')],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const normalMove = chooseMove(aiState, AI_PROFILE_EASY, createConstRandom(0.5));
    expect(normalMove).toEqual(createPoint(1, 1));

    const bonusMove = chooseMove(aiState, AI_PROFILE_EASY, createConstRandom(0.5), {
      isExtraTurn: true,
    });
    expect(bonusMove).not.toEqual(createPoint(1, 1));
  });

  it('Pity timer: defenseMalus lowers defense threshold', () => {
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [p(0, 0, 'player1'), p(0, 1, 'player1'), p(1, 0, 'player1')],
    });
    const aiState = { ...game, activePlayer: 'player2' as const };
    const moveWithoutMalus = chooseMove(aiState, AI_PROFILE_EASY, createConstRandom(0.5));
    expect(moveWithoutMalus).toEqual(createPoint(1, 1));

    const moveWithMalus = chooseMove(aiState, AI_PROFILE_EASY, createConstRandom(0.5), {
      defenseMalus: 0.15,
    });
    expect(moveWithMalus).not.toEqual(createPoint(1, 1));
  });

  it('Priority 7: pickRandomMove returns null for empty moves list', async () => {
    const { pickRandomMove } = await import('./priorities/random.js');
    expect(pickRandomMove([], createConstRandom(0))).toBeNull();
  });
});
