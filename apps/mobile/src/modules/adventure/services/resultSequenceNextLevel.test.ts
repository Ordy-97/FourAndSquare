import { describe, expect, it } from 'vitest';
import type { SequenceContext } from '../model/sequenceTypes.js';
import { INITIAL_SEQUENCE_STATE, transitionSequence } from './resultSequenceMachine.js';

describe('resultSequenceMachine Next Level & Objective Phase', () => {
  const baseContext: SequenceContext = {
    sequenceId: 'seq-test-1',
    isVictory: true,
    starsEarned: 3,
    xpGained: 30,
    coinsGained: 100,
    previousCoins: 200,
    previousStars: 5,
    previousWinStreak: 2,
    nextWinStreak: 3,
    fromLevelNumber: 1,
    toLevelNumber: 2,
    chapterUnlocked: true,
    autoOpenNext: false,
  };

  it('transitions to objective phase when pawn finishes if chapterUnlocked and autoOpenNext', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: baseContext,
    });
    state = transitionSequence(state, { type: 'FINISH_ILLUMINATE' });
    expect(state.phase).toBe('review');
    state = transitionSequence(state, { type: 'OPEN_RESULT_MODAL' });
    state = transitionSequence(state, { type: 'FINISH_CELEBRATE' });
    expect(state.phase).toBe('ready');

    state = transitionSequence(state, { type: 'NEXT_LEVEL_CLICKED' });
    expect(state.phase).toBe('flight');
    expect(state.context?.autoOpenNext).toBe(true);

    state = transitionSequence(state, { type: 'FINISH_FLIGHT' });
    expect(state.phase).toBe('pawn');

    // Finish pawn -> enters objective phase!
    state = transitionSequence(state, { type: 'FINISH_PAWN' });
    expect(state.phase).toBe('objective');

    // Dialog opens -> done
    state = transitionSequence(state, { type: 'OBJECTIVE_OPENED' });
    expect(state.phase).toBe('done');
  });

  it('transitions directly to done if next chapter is locked', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: { ...baseContext, chapterUnlocked: false },
    });
    state = transitionSequence(state, { type: 'SKIP' }); // celebrate
    state = transitionSequence(state, { type: 'SKIP' }); // ready
    state = transitionSequence(state, { type: 'NEXT_LEVEL_CLICKED' });
    state = transitionSequence(state, { type: 'FINISH_FLIGHT' });
    expect(state.phase).toBe('pawn');

    // Locked portal: FINISH_PAWN goes directly to done without opening objective
    state = transitionSequence(state, { type: 'FINISH_PAWN' });
    expect(state.phase).toBe('done');
  });

  it('skipping during pawn immediately reaches objective phase when unlocked', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: baseContext,
    });
    state = transitionSequence(state, { type: 'SKIP' });
    state = transitionSequence(state, { type: 'SKIP' });
    state = transitionSequence(state, { type: 'NEXT_LEVEL_CLICKED' });
    state = transitionSequence(state, { type: 'FINISH_FLIGHT' });
    expect(state.phase).toBe('pawn');

    // User taps map to skip pawn animation -> jumps to objective phase!
    state = transitionSequence(state, { type: 'SKIP' });
    expect(state.phase).toBe('objective');
  });

  it('jumps straight to objective phase with prefersReducedMotion on next level click', () => {
    let state = transitionSequence(
      INITIAL_SEQUENCE_STATE,
      { type: 'START', context: baseContext },
      { prefersReducedMotion: true },
    );
    expect(state.phase).toBe('review');
    state = transitionSequence(
      state,
      { type: 'OPEN_RESULT_MODAL' },
      { prefersReducedMotion: true },
    );
    expect(state.phase).toBe('ready');

    state = transitionSequence(
      state,
      { type: 'NEXT_LEVEL_CLICKED' },
      { prefersReducedMotion: true },
    );
    expect(state.phase).toBe('objective');
  });

  it('keeps isPawnMoving false when advancePawn is false on replay of completed level', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: { ...baseContext, advancePawn: false, coinsGained: 0, starsEarned: 0 },
    });
    state = transitionSequence(state, { type: 'NEXT_LEVEL_CLICKED' });
    expect(state.phase).toBe('pawn');
    expect(state.isPawnMoving).toBe(false);
  });
});
