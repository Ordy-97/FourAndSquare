import { describe, expect, it } from 'vitest';
import { createGame, createSquare, parseLevelConfig } from '@fourandsquare/game-core';
import type { TutorialStep } from '../model/types.js';
import { evaluateStepProgress } from './stepProgressEvaluator.js';

describe('stepProgressEvaluator', () => {
  it('ignores AI moves', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4 });
    const state = createGame(config);
    const step: TutorialStep = {
      id: 'step-1',
      intent: 'build',
      idleMs: 4000,
      bubbleMs: 8000,
      bubbleKey: 'key',
      completeWhen: 'squareFormed',
    };

    const result = evaluateStepProgress({
      step,
      stateBefore: state,
      move: { row: 0, col: 0 },
      newSquares: [],
      player: 'player2',
      isHuman: false,
    });

    expect(result.advances).toBe(true);
    expect(result.completesStep).toBe(false);
  });

  it('completes on squareFormed when newSquares is non-empty', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4 });
    const state = createGame(config);
    const step: TutorialStep = {
      id: 'step-1',
      intent: 'build',
      idleMs: 4000,
      bubbleMs: 8000,
      bubbleKey: 'key',
      completeWhen: 'squareFormed',
    };

    const dummySquare = createSquare({ row: 0, col: 0 }, 1, 'player1');

    const result = evaluateStepProgress({
      step,
      stateBefore: state,
      move: { row: 1, col: 0 },
      newSquares: [dummySquare],
      player: 'player1',
      isHuman: true,
    });

    expect(result.advances).toBe(true);
    expect(result.completesStep).toBe(true);
  });

  it('evaluates block step correctly for block and non-block moves', () => {
    const config = parseLevelConfig({
      nbRow: 3,
      nbCol: 3,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 0 }, player: 'player2' },
      ],
    });
    const state = createGame(config);
    const step: TutorialStep = {
      id: 'lvl4-block',
      intent: 'block',
      idleMs: 4000,
      bubbleMs: 8000,
      bubbleKey: 'adventure.tutorial.level4',
      completeWhen: 'blocked',
    };

    // Correct blocking move at (1, 1)
    const blockResult = evaluateStepProgress({
      step,
      stateBefore: state,
      move: { row: 1, col: 1 },
      newSquares: [],
      player: 'player1',
      isHuman: true,
    });
    expect(blockResult.advances).toBe(true);
    expect(blockResult.completesStep).toBe(true);

    // Wrong move at (2, 2)
    const missResult = evaluateStepProgress({
      step,
      stateBefore: state,
      move: { row: 2, col: 2 },
      newSquares: [],
      player: 'player1',
      isHuman: true,
    });
    expect(missResult.advances).toBe(false);
    expect(missResult.completesStep).toBe(false);
  });
});
