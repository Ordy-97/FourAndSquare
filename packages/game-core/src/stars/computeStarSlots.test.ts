import { describe, expect, it } from 'vitest';
import {
  computeStarSlots,
  countEarnedStarSlots,
  mergeStarSlots,
  parseLevelConfig,
  validateLevel,
} from '../index.js';

describe('computeStarSlots and starSlots validation', () => {
  it('computes 3 separate slots and supports cumulative merging across attempts', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      iaLevel: 3,
      starSlots: {
        motif: 'fork',
        challenge: { kind: 'moves', value: 6 },
      },
    });

    const victory = { isGameOver: true, isVictory: true };
    const defeat = { isGameOver: true, isVictory: false };

    expect(
      computeStarSlots(defeat, cfg, {
        movesUsed: 4,
        detectedMotifs: [{ motifId: 'fork', count: 1 }],
      }),
    ).toEqual({
      win: false,
      motif: false,
      challenge: false,
    });

    const attempt1 = computeStarSlots(victory, cfg, {
      movesUsed: 9,
      detectedMotifs: [{ motifId: 'fork', count: 1 }],
    });
    expect(attempt1).toEqual({ win: true, motif: true, challenge: false });
    expect(countEarnedStarSlots(attempt1)).toBe(2);

    const attempt2 = computeStarSlots(victory, cfg, { movesUsed: 5, detectedMotifs: [] });
    expect(attempt2).toEqual({ win: true, motif: false, challenge: true });

    const cumulative = mergeStarSlots(attempt1, attempt2);
    expect(cumulative).toEqual({ win: true, motif: true, challenge: true });
    expect(countEarnedStarSlots(cumulative)).toBe(3);
  });

  it('supports seconds, margin, and noBonus challenge kinds', () => {
    const secCfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      starSlots: { motif: 'cool', challenge: { kind: 'seconds', value: 20 } },
    });
    expect(
      computeStarSlots({ isGameOver: true, isVictory: true }, secCfg, { playerSeconds: 20 })
        .challenge,
    ).toBe(true);
    expect(
      computeStarSlots({ isGameOver: true, isVictory: true }, secCfg, { playerSeconds: 21 })
        .challenge,
    ).toBe(false);

    const marginCfg = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: false,
      iaLevel: 3,
      starSlots: { motif: 'wall', challenge: { kind: 'margin', value: 5 } },
    });
    expect(
      computeStarSlots({ isGameOver: true, isVictory: true }, marginCfg, { margin: 5 }).challenge,
    ).toBe(true);
    expect(
      computeStarSlots({ isGameOver: true, isVictory: true }, marginCfg, { margin: 4 }).challenge,
    ).toBe(false);

    const noBonusCfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      starSlots: { motif: 'nested', challenge: { kind: 'noBonus' } },
    });
    expect(
      computeStarSlots({ isGameOver: true, isVictory: true }, noBonusCfg, { bonusUsed: [] })
        .challenge,
    ).toBe(true);
    expect(
      computeStarSlots({ isGameOver: true, isVictory: true }, noBonusCfg, { bonusUsed: ['hint'] })
        .challenge,
    ).toBe(false);
  });

  it('rejects gold motif on levels without gold modifier via Zod and validator', () => {
    expect(() =>
      parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        only: true,
        starSlots: { motif: 'gold', challenge: { kind: 'moves', value: 4 } },
      }),
    ).toThrow(/gold/i);

    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [{ type: 'gold', dots: [{ row: 0, col: 0 }] }],
      starSlots: { motif: 'gold', challenge: { kind: 'moves', value: 4 } },
    });
    expect(validateLevel(cfg, { number: 24 }).valid).toBe(true);
  });
});
