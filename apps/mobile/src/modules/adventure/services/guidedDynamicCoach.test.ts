import { describe, expect, it } from 'vitest';
import { applyMove, createGame, parseLevelConfig } from '@fourandsquare/game-core';
import chapter1Data from '../data/chapter-1.json';
import { adventureLevelSchema } from '../model/schema.js';
import { resolveGuidedDynamicCoach } from './guidedDynamicCoach.js';

const level1 = adventureLevelSchema.parse(chapter1Data.levels[0]);
const step1 = level1.tutorial[0] ?? null;
const step2 = level1.tutorial[1] ?? null;
const step3 = level1.tutorial[2] ?? null;

describe('resolveGuidedDynamicCoach', () => {
  it('shows stage 1 cue immediately even when baseBubbleKey is null before idle timer', () => {
    const state = createGame(parseLevelConfig({ ...level1.config, preList: step1?.preList ?? [] }));
    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step1,
        gameState: state,
        consecutiveRefused: 0,
        baseBubbleKey: null,
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.level1Step1', expression: 'encouraging' });
  });

  it('switches to oops expression and tapRingHint on 1st wrong tap, then restores step key on 2nd', () => {
    const state = createGame(parseLevelConfig({ ...level1.config, preList: step1?.preList ?? [] }));
    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step1,
        gameState: state,
        consecutiveRefused: 1,
        baseBubbleKey: null,
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.tapRingHint', expression: 'oops' });

    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step1,
        gameState: state,
        consecutiveRefused: 2,
        baseBubbleKey: 'adventure.tutorial.level1Step1',
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.level1Step1', expression: 'oops' });
  });

  it('says oneCornerLeft dynamically after placing 1st dot on stage 2', () => {
    const state0 = createGame(
      parseLevelConfig({ ...level1.config, preList: step2?.preList ?? [] }),
    );
    const state1 = applyMove(state0, { row: 2, col: 1 }).state;
    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step2,
        gameState: state1,
        consecutiveRefused: 0,
        baseBubbleKey: 'adventure.tutorial.level1Step2',
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.oneCornerLeft', expression: 'encouraging' });
  });

  it('updates stage 3 message as dots are placed up to closing corner', () => {
    const state0 = createGame(level1.config);
    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step3,
        gameState: state0,
        consecutiveRefused: 0,
        baseBubbleKey: 'adventure.tutorial.level1',
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.level1', expression: 'encouraging' });

    const s1 = applyMove(state0, { row: 1, col: 1 }).state;
    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step3,
        gameState: s1,
        consecutiveRefused: 0,
        baseBubbleKey: null,
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.keepBuilding', expression: 'encouraging' });

    const s2 = applyMove(s1, { row: 1, col: 2 }).state;
    const s3 = applyMove(s2, { row: 2, col: 1 }).state;
    expect(
      resolveGuidedDynamicCoach({
        isGuided: true,
        currentStep: step3,
        gameState: s3,
        consecutiveRefused: 0,
        baseBubbleKey: null,
      }),
    ).toEqual({ bubbleKey: 'adventure.tutorial.oneCornerLeft', expression: 'surprised' });
  });
});
