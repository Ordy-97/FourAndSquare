import { describe, expect, it } from 'vitest';
import type { SequenceContext } from '../model/sequenceTypes.js';
import { INITIAL_SEQUENCE_STATE, transitionSequence } from '../services/resultSequenceMachine.js';

const baseCtx: SequenceContext = {
  sequenceId: 'seq-build-test',
  isVictory: true,
  starsEarned: 3,
  xpGained: 50,
  coinsGained: 30,
  previousCoins: 100,
  previousStars: 0,
  previousWinStreak: 0,
  nextWinStreak: 1,
  fromLevelNumber: 3,
  toLevelNumber: 4,
  chapterUnlocked: true,
};

const sampleBuild = {
  chapterId: 'chapter-1',
  fromTier: 0,
  toTier: 1,
  rewardIds: ['frame_ch1_ink'],
  stonesGained: 3,
};

describe('resultSequenceMachine — build phase', () => {
  it('enters build phase after flight when a pending build exists and returns to pawn on BUILD_SHEET_CLOSED', () => {
    let s = transitionSequence(INITIAL_SEQUENCE_STATE, { type: 'START', context: baseCtx });
    s = transitionSequence(s, { type: 'FINISH_ILLUMINATE' });
    s = transitionSequence(s, { type: 'FINISH_CELEBRATE' });
    s = transitionSequence(s, { type: 'NEXT_LEVEL_CLICKED' });
    expect(s.phase).toBe('flight');

    s = transitionSequence(s, { type: 'FINISH_FLIGHT', build: sampleBuild });
    expect(s.phase).toBe('build');
    expect(s.context?.build).toEqual(sampleBuild);

    s = transitionSequence(s, { type: 'BUILD_SHEET_CLOSED' });
    expect(s.phase).toBe('pawn');
    expect(s.isPawnMoving).toBe(true);
  });

  it('skips build phase cleanly to pawn and opens sanctuary directly to done', () => {
    const start = transitionSequence(INITIAL_SEQUENCE_STATE, { type: 'START', context: baseCtx });
    const flight = transitionSequence(start, { type: 'NEXT_LEVEL_CLICKED' });
    const build = transitionSequence(flight, { type: 'FINISH_FLIGHT', build: sampleBuild });
    expect(build.phase).toBe('build');

    const skipped = transitionSequence(build, { type: 'SKIP' });
    expect(skipped.phase).toBe('pawn');

    const opened = transitionSequence(build, { type: 'OPEN_SANCTUARY' });
    expect(opened.phase).toBe('done');
    expect(opened.isPawnMoving).toBe(false);
  });

  it('runs standalone START_BUILD from idle without moving pawn', () => {
    let s = transitionSequence(INITIAL_SEQUENCE_STATE, { type: 'START_BUILD', build: sampleBuild });
    expect(s.phase).toBe('build');
    s = transitionSequence(s, { type: 'BUILD_SHEET_CLOSED' });
    expect(s.phase).toBe('done');
    expect(s.isPawnMoving).toBe(false);
  });

  it('chains flight -> motif -> stoneFill -> pawn without overlapping phases', () => {
    const motifCtx: SequenceContext = { ...baseCtx, earnedMotifId: 'cool' };
    const stoneFill = {
      chapterId: 'chapter-1',
      stonesGained: 1,
      fromStones: 0,
      toStones: 1,
      builtTiers: 0,
      tierCost: 2,
    };
    let s = transitionSequence(INITIAL_SEQUENCE_STATE, { type: 'START', context: motifCtx });
    s = transitionSequence(s, { type: 'FINISH_ILLUMINATE' });
    s = transitionSequence(s, { type: 'FINISH_CELEBRATE' });
    s = transitionSequence(s, { type: 'NEXT_LEVEL_CLICKED' });
    expect(s.phase).toBe('flight');

    s = transitionSequence(s, { type: 'FINISH_FLIGHT', stoneFill });
    expect(s.phase).toBe('motif');
    expect(s.isMotifAbsorbing).toBe(false);

    s = transitionSequence(s, { type: 'MOTIF_IMPACT' });
    expect(s.isMotifAbsorbing).toBe(true);

    s = transitionSequence(s, { type: 'FINISH_MOTIF' });
    expect(s.phase).toBe('stoneFill');
    expect(s.isMotifAbsorbing).toBe(false);

    s = transitionSequence(s, { type: 'FINISH_STONE_FILL' });
    expect(s.phase).toBe('pawn');
    expect(s.isPawnMoving).toBe(true);
  });
});
