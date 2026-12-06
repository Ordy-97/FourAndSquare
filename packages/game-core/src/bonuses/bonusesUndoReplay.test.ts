import { describe, expect, it } from 'vitest';
import { applyMove, createPoint, getCell, parseLevelConfig } from '../index.js';
import { createGame } from '../turn/index.js';
import { executeBonus } from './executeBonus.js';
import { initBonusSession } from './initBonusSession.js';
import { revertLockBonus } from './revertLockBonus.js';

describe('Bonuses: Undo, Replay & Scenarios', () => {
  const vsAiConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    coups: 10,
    bonusPolicy: { allowed: ['undo', 'replay'] },
  });

  const soloConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    only: true,
    coups: 10,
    bonusPolicy: { allowed: ['undo', 'replay'] },
  });

  it('rejects undo when history is empty', () => {
    const game = createGame(vsAiConfig);
    const session = initBonusSession(vsAiConfig, ['undo', 'replay']);
    const res = executeBonus(game, session, 'undo');
    expect(res.success).toBe(false);
    expect(res.reason).toBe('no_moves_to_undo');
  });

  it('undo restores state after single human move in solo mode and preserves elapsedMs', () => {
    const game = createGame(soloConfig);
    const session = initBonusSession(soloConfig, ['undo', null]);
    const sessionWithHistory = { ...session, history: [game] };

    const moveRes = applyMove(game, createPoint(0, 0), 1500);
    expect(moveRes.state.movesCount).toBe(1);
    expect(moveRes.state.activePlayer).toBe('player1');

    const undoRes = executeBonus(moveRes.state, sessionWithHistory, 'undo');
    expect(undoRes.success).toBe(true);
    expect(undoRes.gameState.movesCount).toBe(0);
    expect(getCell(undoRes.gameState.grid, createPoint(0, 0))).toBe('empty');
    expect(undoRes.gameState.activePlayer).toBe('player1');
    expect(undoRes.gameState.elapsedMs).toBe(1500);
    expect(undoRes.bonusState.slots[0]?.used).toBe(true);
  });

  it('undo rolls back both human move and AI response', () => {
    const game = createGame(vsAiConfig);
    const session = initBonusSession(vsAiConfig, ['undo', null]);

    const afterHuman = applyMove(game, createPoint(0, 0), 1000);
    const afterAi = applyMove(afterHuman.state, createPoint(1, 1), 2000);

    const sessionWithTwoMoves = { ...session, history: [game, afterHuman.state] };
    const undoRes = executeBonus(afterAi.state, sessionWithTwoMoves, 'undo');

    expect(undoRes.success).toBe(true);
    expect(getCell(undoRes.gameState.grid, createPoint(0, 0))).toBe('empty');
    expect(getCell(undoRes.gameState.grid, createPoint(1, 1))).toBe('empty');
    expect(undoRes.gameState.activePlayer).toBe('player1');
    expect(undoRes.gameState.movesCount).toBe(0);
  });

  it('property: applying move and undoing restores exact grid, scores, and completed squares', () => {
    const game = createGame(soloConfig);
    const session = initBonusSession(soloConfig, ['undo', null]);

    const candidates = [createPoint(0, 0), createPoint(0, 1), createPoint(1, 0), createPoint(1, 1)];
    for (const pt of candidates) {
      const sWithHist = { ...session, history: [game] };
      const moved = applyMove(game, pt, 500);
      const undone = executeBonus(moved.state, sWithHist, 'undo');

      expect(undone.success).toBe(true);
      expect(undone.gameState.grid).toEqual(game.grid);
      expect(undone.gameState.scores).toEqual(game.scores);
      expect(undone.gameState.completedSquares).toEqual(game.completedSquares);
      expect(undone.gameState.movesCount).toBe(game.movesCount);
      expect(undone.gameState.activePlayer).toBe('player1');
    }
  });

  it('replay bonus activates and gives player1 extra turn on non-scoring move', () => {
    const game = createGame(vsAiConfig);
    const session = initBonusSession(vsAiConfig, ['replay', null]);

    const res = executeBonus(game, session, 'replay');
    expect(res.success).toBe(true);
    expect(res.bonusState.replayActive).toBe(true);
    expect(res.bonusState.slots[0]?.used).toBe(true);

    const move1 = applyMove(game, createPoint(0, 0), 1000, {
      replayActive: res.bonusState.replayActive,
    });
    expect(move1.extraTurn).toBe(true);
    expect(move1.replayConsumed).toBe(true);
    expect(move1.state.activePlayer).toBe('player1');
    expect(move1.state.movesCount).toBe(1);

    const move2 = applyMove(move1.state, createPoint(0, 1), 1500, { replayActive: false });
    expect(move2.extraTurn).toBe(false);
    expect(move2.state.activePlayer).toBe('player2');
    expect(move2.state.movesCount).toBe(2);
  });

  it('scenario combining replay, combo, and chrono: both moves count toward moves ceiling', () => {
    const preList = [
      { point: createPoint(0, 0), player: 'player1' as const },
      { point: createPoint(0, 1), player: 'player1' as const },
      { point: createPoint(1, 0), player: 'player1' as const },
    ];
    const comboCfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      coups: 5,
      preList,
      bonusPolicy: { allowed: ['replay'] },
    });
    const game = createGame(comboCfg);
    const session = initBonusSession(comboCfg, ['replay', null]);

    const replayRes = executeBonus(game, session, 'replay');
    expect(replayRes.success).toBe(true);

    const moveRes = applyMove(game, createPoint(1, 1), 2000, { replayActive: true });
    expect(moveRes.comboExtraTurn).toBe(true);
    expect(moveRes.replayConsumed).toBe(true);
    expect(moveRes.extraTurn).toBe(true);
    expect(moveRes.state.scores.player1).toBe(1);
    expect(moveRes.state.movesCount).toBe(1);
  });

  it('reverts a lock bonus move back to empty cell, clears inactiveDot, and refunds slot', () => {
    const lockCfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      coups: 10,
      bonusPolicy: { allowed: ['lock'] },
    });
    const game = createGame(lockCfg);
    const session = initBonusSession(lockCfg, ['lock', null]);
    const target = createPoint(1, 2);

    const locked = executeBonus(game, session, 'lock', { targetPoint: target });
    expect(locked.success).toBe(true);
    expect(getCell(locked.gameState.grid, target)).toBe('inactive');
    expect(locked.bonusState.slots[0]?.used).toBe(true);
    expect(locked.bonusState.bonusUsed).toEqual(['lock']);

    const reverted = revertLockBonus(locked.gameState, locked.bonusState, target);
    expect(getCell(reverted.gameState.grid, target)).toBe('empty');
    expect(reverted.gameState.config.inactiveDots ?? []).toHaveLength(0);
    expect(reverted.bonusState.slots[0]?.used).toBe(false);
    expect(reverted.bonusState.bonusUsed).toEqual([]);
  });
});
