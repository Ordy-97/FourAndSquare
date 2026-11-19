import { describe, it, expect } from 'vitest';
import { createPoint, parseLevelConfig } from '../index.js';
import { createGame, applyMove } from '../turn/index.js';
import { chooseMove } from './chooseMove.js';
import { shouldAiPrioritizeGold, pickGoldCandidate } from './goldAi.js';
import { AI_PROFILE_EASY, AI_PROFILE_BEGINNER_EASY } from './profiles.js';
import { getHint } from '../hint/getHint.js';

describe('Gold Dot AI Prioritization and Hints', () => {
  it('prioritizes gold winning move at palier 4 (easy) and getHint', () => {
    expect(shouldAiPrioritizeGold(AI_PROFILE_BEGINNER_EASY)).toBe(false);
    expect(shouldAiPrioritizeGold(AI_PROFILE_EASY)).toBe(true);

    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [{ type: 'gold', dots: [{ row: 1, col: 1 }] }],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    state = applyMove(state, createPoint(3, 3)).state;
    state = applyMove(state, createPoint(3, 4)).state;
    state = applyMove(state, createPoint(4, 3)).state;

    const fakeRandom = { next: () => 0.0 };
    const easyMove = chooseMove(state, AI_PROFILE_EASY, fakeRandom);
    expect(easyMove).toEqual(createPoint(1, 1));

    const hint = getHint(state, 'player1', 'complete');
    expect(hint?.point).toEqual(createPoint(1, 1));
  });

  it('handles empty candidates or gold dots in pickGoldCandidate', () => {
    expect(pickGoldCandidate([], [{ row: 0, col: 0 }])).toBeNull();
    expect(pickGoldCandidate([{ row: 1, col: 1 }], [])).toBeNull();
    expect(pickGoldCandidate([{ row: 1, col: 1 }], [{ row: 0, col: 0 }])).toBeNull();
  });
});
