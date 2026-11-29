import { describe, expect, it } from 'vitest';
import { AI_PROFILES } from './profiles.js';
import {
  findTideUrgentWinningMoves,
  isSquareTouchingCrown,
  pickTideCandidate,
  shouldAiPrioritizeTide,
} from './tideAi.js';
import type { ScannedSquare } from './priorities/index.js';

describe('tideAi logic', () => {
  it('identifies palier >= 5 profiles for tide prioritization', () => {
    expect(shouldAiPrioritizeTide(AI_PROFILES.beginner)).toBe(false);
    expect(shouldAiPrioritizeTide(AI_PROFILES['beginner-easy'])).toBe(false);
    expect(shouldAiPrioritizeTide(AI_PROFILES['easy-beginner'])).toBe(false);
    expect(shouldAiPrioritizeTide(AI_PROFILES.easy)).toBe(false);
    expect(shouldAiPrioritizeTide(AI_PROFILES['easy-moyen'])).toBe(true);
    expect(shouldAiPrioritizeTide(AI_PROFILES.moyen)).toBe(true);
    expect(shouldAiPrioritizeTide(AI_PROFILES['moyen-hard'])).toBe(true);
    expect(shouldAiPrioritizeTide(AI_PROFILES.hard)).toBe(true);
  });

  it('detects squares touching crown dots', () => {
    const crown = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
    ];
    const cornersTouching = [
      { row: 0, col: 0 },
      { row: 0, col: 2 },
      { row: 2, col: 0 },
      { row: 2, col: 2 },
    ];
    const cornersNotTouching = [
      { row: 1, col: 1 },
      { row: 1, col: 3 },
      { row: 3, col: 1 },
      { row: 3, col: 3 },
    ];
    expect(isSquareTouchingCrown(cornersTouching, crown)).toBe(true);
    expect(isSquareTouchingCrown(cornersNotTouching, crown)).toBe(false);
    expect(isSquareTouchingCrown(cornersTouching, [])).toBe(false);
  });

  it('filters tide urgent winning moves and picks matching candidates', () => {
    const warning = [
      { row: 0, col: 0 },
      { row: 0, col: 2 },
    ];
    const scanned: ScannedSquare[] = [
      {
        key: 'sq-urgent',
        size: 1,
        topLeft: { row: 0, col: 0 },
        corners: [
          { row: 0, col: 0 },
          { row: 0, col: 1 },
          { row: 1, col: 0 },
          { row: 1, col: 1 },
        ],
        ownedCorners: [
          { row: 0, col: 0 },
          { row: 0, col: 1 },
          { row: 1, col: 0 },
        ],
        opponentCorners: [],
        emptyCorners: [{ row: 1, col: 1 }],
        inactiveCorners: [],
      },
      {
        key: 'sq-safe',
        size: 1,
        topLeft: { row: 3, col: 3 },
        corners: [
          { row: 3, col: 3 },
          { row: 3, col: 4 },
          { row: 4, col: 3 },
          { row: 4, col: 4 },
        ],
        ownedCorners: [
          { row: 3, col: 3 },
          { row: 3, col: 4 },
          { row: 4, col: 3 },
        ],
        opponentCorners: [],
        emptyCorners: [{ row: 4, col: 4 }],
        inactiveCorners: [],
      },
    ];

    const urgent = findTideUrgentWinningMoves(scanned, warning);
    expect(urgent).toEqual([{ row: 1, col: 1 }]);

    const candidates = [
      { row: 4, col: 4 },
      { row: 1, col: 1 },
    ];
    const chosen = pickTideCandidate(candidates, urgent);
    expect(chosen).toEqual({ row: 1, col: 1 });
  });
});
