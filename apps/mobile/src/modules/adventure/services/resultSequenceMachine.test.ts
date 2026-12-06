import { describe, expect, it } from 'vitest';
import type { SequenceContext } from '../model/sequenceTypes.js';
import { INITIAL_SEQUENCE_STATE, transitionSequence } from './resultSequenceMachine.js';

describe('resultSequenceMachine pure service', () => {
  const victoryContext: SequenceContext = {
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
    chapterUnlocked: false,
  };

  const defeatContext: SequenceContext = {
    isVictory: false,
    starsEarned: 0,
    xpGained: 0,
    coinsGained: 0,
    previousCoins: 200,
    previousStars: 5,
    previousWinStreak: 2,
    nextWinStreak: 0,
    defeatReason: 'movesExceeded',
    fromLevelNumber: 1,
    toLevelNumber: null,
    chapterUnlocked: false,
  };

  it('runs complete victory sequence: idle -> illuminate -> review -> celebrate -> ready -> flight -> pawn -> done', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: victoryContext,
    });
    expect(state.phase).toBe('illuminate');
    expect(state.isIlluminating).toBe(true);

    state = transitionSequence(state, { type: 'FINISH_ILLUMINATE' });
    expect(state.phase).toBe('review');
    expect(state.isIlluminating).toBe(false);

    // Tap skip must NOT bypass mandatory Continuer button on review banner
    state = transitionSequence(state, { type: 'SKIP' });
    expect(state.phase).toBe('review');

    state = transitionSequence(state, { type: 'OPEN_RESULT_MODAL' });
    expect(state.phase).toBe('celebrate');
    expect(state.displayedStars).toBe(0);

    state = transitionSequence(state, { type: 'STEP_STAR', starIndex: 1 });
    expect(state.displayedStars).toBe(1);

    state = transitionSequence(state, { type: 'PROGRESS_COUNTERS', xp: 15, coins: 50 });
    expect(state.displayedXp).toBe(15);
    expect(state.displayedCoins).toBe(50);

    state = transitionSequence(state, { type: 'FINISH_CELEBRATE' });
    expect(state.phase).toBe('ready');
    expect(state.displayedStars).toBe(3);
    expect(state.displayedXp).toBe(30);
    expect(state.displayedCoins).toBe(100);
    expect(state.displayedWinStreak).toBe(3);

    state = transitionSequence(state, { type: 'CONTINUE_CLICKED' });
    expect(state.phase).toBe('flight');
    expect(state.isFlightActive).toBe(true);
    expect(state.topBarCoins).toBe(200);

    state = transitionSequence(state, { type: 'TOKENS_LANDED' });
    expect(state.topBarCoins).toBe(300);
    expect(state.topBarStars).toBe(8);

    state = transitionSequence(state, { type: 'FINISH_FLIGHT' });
    expect(state.phase).toBe('pawn');
    expect(state.isPawnMoving).toBe(true);

    state = transitionSequence(state, { type: 'FINISH_PAWN' });
    expect(state.phase).toBe('done');
    expect(state.isPawnMoving).toBe(false);
  });

  it('handles user skip on celebrate/flight/pawn after opening result modal', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: victoryContext,
    });
    expect(state.phase).toBe('illuminate');

    // Skip during illumination moves to mandatory review banner (never opens modal automatically)
    state = transitionSequence(state, { type: 'SKIP' });
    expect(state.phase).toBe('review');

    state = transitionSequence(state, { type: 'OPEN_RESULT_MODAL' });
    expect(state.phase).toBe('celebrate');

    // Skip during celebrate -> ready with full values
    state = transitionSequence(state, { type: 'SKIP' });
    expect(state.phase).toBe('ready');
    expect(state.displayedStars).toBe(3);
    expect(state.displayedXp).toBe(30);
    expect(state.displayedCoins).toBe(100);

    // Continue -> flight
    state = transitionSequence(state, { type: 'CONTINUE_CLICKED' });
    expect(state.phase).toBe('flight');

    // Skip flight -> immediate update & pawn
    state = transitionSequence(state, { type: 'SKIP' });
    expect(state.phase).toBe('pawn');
    expect(state.topBarCoins).toBe(300);
    expect(state.topBarStars).toBe(8);

    // Skip pawn -> done
    state = transitionSequence(state, { type: 'SKIP' });
    expect(state.phase).toBe('done');
  });

  it('starts in review when prefersReducedMotion is true and requires OPEN_RESULT_MODAL', () => {
    const started = transitionSequence(
      INITIAL_SEQUENCE_STATE,
      { type: 'START', context: victoryContext },
      { prefersReducedMotion: true },
    );
    expect(started.phase).toBe('review');

    const ready = transitionSequence(
      started,
      { type: 'OPEN_RESULT_MODAL' },
      { prefersReducedMotion: true },
    );
    expect(ready.phase).toBe('ready');
    expect(ready.displayedStars).toBe(3);
    expect(ready.displayedXp).toBe(30);
    expect(ready.displayedCoins).toBe(100);
    expect(ready.displayedWinStreak).toBe(3);

    const contState = transitionSequence(
      ready,
      { type: 'CONTINUE_CLICKED' },
      { prefersReducedMotion: true },
    );
    expect(contState.phase).toBe('done');
  });

  it('defeat transitions: illuminate -> review -> OPEN_RESULT_MODAL -> ready with zero gains', () => {
    let state = transitionSequence(INITIAL_SEQUENCE_STATE, {
      type: 'START',
      context: defeatContext,
    });
    expect(state.phase).toBe('illuminate');
    expect(state.displayedStars).toBe(0);

    state = transitionSequence(state, { type: 'FINISH_ILLUMINATE' });
    expect(state.phase).toBe('review');

    state = transitionSequence(state, { type: 'OPEN_RESULT_MODAL' });
    expect(state.phase).toBe('ready');
    expect(state.displayedStars).toBe(0);
    expect(state.displayedXp).toBe(0);
    expect(state.displayedCoins).toBe(0);
    expect(state.displayedWinStreak).toBe(0);
  });
});
