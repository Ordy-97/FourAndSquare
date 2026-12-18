import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { applyMove, createGame, parseLevelConfig } from '@fourandsquare/game-core';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { defaultEconomyData } from '../../economy/index.js';
import { setMotifsStoragePort, useMotifsStore } from '../../motifs/index.js';
import { applyLevelResult } from './applyLevelResult.js';

describe('applyLevelResult with starSlots and motifs', () => {
  beforeEach(async () => {
    setFeatureFlagOverride('motifs', true);
    setMotifsStoragePort(createMemoryStorage());
    await useMotifsStore.getState().reset();
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('accumulates win + motif on attempt 1 and challenge on attempt 2 to reach 3 stars', () => {
    const levelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 1,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 0 }, player: 'player1' },
      ],
      starSlots: { motif: 'giant', challenge: { kind: 'moves', value: 1 } },
    });

    // Attempt 1: play an extra dot first (2 moves > 1), then close the 4x4 giant square
    const s0 = createGame(levelConfig);
    const s1 = applyMove(s0, { row: 2, col: 2 }).state;
    const s2 = applyMove(s1, { row: 4, col: 4 }).state;

    const out1 = applyLevelResult({
      attemptId: 'att-1',
      levelNumber: 30,
      levelConfig,
      consumesLife: false,
      movesCount: 2,
      playerSquares: 1,
      isVictory: true,
      previousEconomy: defaultEconomyData,
      processedAttempts: new Set(),
      history: [s0, s1],
      bonusUsed: [],
      finalState: s2,
    });

    expect(out1.earnedSlots).toEqual({ win: true, motif: true, challenge: false });
    expect(out1.bestStars).toBe(2);
    expect(out1.nextEconomy.completedLevels['30']).toEqual({
      stars: 2,
      slots: { win: true, motif: true, challenge: false },
    });

    // Attempt 2: win in 1 move using a hint bonus? No, play a 1x1? Even simpler:
    // Simulate a 1-move victory without giant motif
    const out2 = applyLevelResult({
      attemptId: 'att-2',
      levelNumber: 30,
      levelConfig,
      consumesLife: false,
      movesCount: 1,
      playerSquares: 1,
      isVictory: true,
      previousEconomy: out1.nextEconomy,
      processedAttempts: new Set(['att-1']),
      history: [],
      bonusUsed: [],
      finalState: { ...s0, endResult: { isGameOver: true, isVictory: true } },
    });

    expect(out2.earnedSlots).toEqual({ win: true, motif: false, challenge: true });
    expect(out2.mergedSlots).toEqual({ win: true, motif: true, challenge: true });
    expect(out2.bestStars).toBe(3);
  });

  it('detects motif on defeat without awarding star slot 2', () => {
    const levelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      iaLevel: 3,
      totalPoint: 2,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 0 }, player: 'player1' },
      ],
      starSlots: { motif: 'giant', challenge: { kind: 'moves', value: 3 } },
    });

    const s0 = createGame(levelConfig);
    const s1 = applyMove(s0, { row: 4, col: 4 }).state;
    const lostState = { ...s1, endResult: { isGameOver: true, isVictory: false } };

    const defeatOut = applyLevelResult({
      attemptId: 'att-defeat',
      levelNumber: 30,
      levelConfig,
      consumesLife: false,
      movesCount: 1,
      isVictory: false,
      previousEconomy: defaultEconomyData,
      processedAttempts: new Set(),
      history: [s0],
      bonusUsed: [],
      finalState: lostState,
    });

    expect(defeatOut.detectedMotifs?.map((m) => m.motifId)).toContain('giant');
    expect(defeatOut.starsEarned).toBe(0);
    expect(defeatOut.nextEconomy.completedLevels['30']).toBeUndefined();
  });
});
