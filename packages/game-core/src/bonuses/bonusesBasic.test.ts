import { describe, expect, it } from 'vitest';
import { createPoint, getCell, parseLevelConfig } from '../index.js';
import { createGame } from '../turn/index.js';
import { initBonusSession } from './initBonusSession.js';
import { executeBonus } from './executeBonus.js';
import { validateBonusPreconditions } from './validateBonusUse.js';

describe('Bonuses Basic & Validations', () => {
  const baseConfig = parseLevelConfig({
    nbRow: 5,
    nbCol: 5,
    totalTime: 60,
    turnTimer: 10,
    pointToHit: { row: 2, col: 2 },
    inactiveDots: [{ row: 0, col: 0 }],
    modifiers: [{ type: 'gold', dots: [{ row: 1, col: 1 }] }],
    bonusPolicy: { allowed: ['hint', 'undo', 'hourglass', 'lock', 'replay'] },
  });

  it('initializes session with up to 2 equipped slots', () => {
    const session = initBonusSession(baseConfig, ['hint', 'lock']);
    expect(session.slots[0]).toEqual({ id: 'hint', used: false });
    expect(session.slots[1]).toEqual({ id: 'lock', used: false });
    expect(session.bonusUsed).toEqual([]);
    expect(session.replayActive).toBe(false);
  });

  it('rejects all slots if bonusPolicy is pure or none', () => {
    const pureCfg = parseLevelConfig({ nbRow: 5, nbCol: 5, bonusPolicy: { pure: true } });
    const session = initBonusSession(pureCfg, ['hint', 'undo']);
    expect(session.slots[0]).toBeNull();
    expect(session.slots[1]).toBeNull();
  });

  it('rejects bonus execution if game is over or not player turn', () => {
    const game = createGame(baseConfig);
    const session = initBonusSession(baseConfig, ['hint', 'lock']);
    const overGame = { ...game, endResult: { isGameOver: true, isVictory: false } };
    expect(validateBonusPreconditions(overGame, session, 'hint')).toBe('game_over');

    const p2Game = { ...game, activePlayer: 'player2' as const };
    expect(validateBonusPreconditions(p2Game, session, 'hint')).toBe('not_player_turn');
  });

  it('rejects bonus if not allowed by policy, not equipped, or already used', () => {
    const restrictedCfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      bonusPolicy: { allowed: ['hint'] },
    });
    const game = createGame(restrictedCfg);
    const session = initBonusSession(restrictedCfg, ['hint', null]);

    expect(validateBonusPreconditions(game, session, 'lock')).toBe('not_allowed');
    expect(validateBonusPreconditions(game, session, 'undo')).toBe('not_allowed');

    const usedSession = {
      ...session,
      slots: [{ id: 'hint' as const, used: true }, null] as const,
    };
    expect(validateBonusPreconditions(game, usedSession, 'hint')).toBe('slot_already_used');
  });

  it('validates lock target: rejects occupied, inactive, gold, or pointToHit', () => {
    const game = createGame(baseConfig);
    const session = initBonusSession(baseConfig, ['lock', 'hourglass']);

    expect(validateBonusPreconditions(game, session, 'lock', createPoint(0, 0))).toBe(
      'invalid_target',
    );
    expect(validateBonusPreconditions(game, session, 'lock', createPoint(1, 1))).toBe(
      'invalid_target',
    );
    expect(validateBonusPreconditions(game, session, 'lock', createPoint(2, 2))).toBe(
      'invalid_target',
    );
    expect(validateBonusPreconditions(game, session, 'lock', createPoint(9, 9))).toBe(
      'invalid_target',
    );

    // Free point is accepted
    expect(validateBonusPreconditions(game, session, 'lock', createPoint(3, 3))).toBeNull();
  });

  it('executes hint without mutating game state', () => {
    const game = createGame(baseConfig);
    const session = initBonusSession(baseConfig, ['hint', 'lock']);
    const res = executeBonus(game, session, 'hint');

    expect(res.success).toBe(true);
    expect(res.hintMove).toBeDefined();
    expect(res.gameState.grid).toBe(game.grid);
    expect(res.bonusState.slots[0]?.used).toBe(true);
    expect(res.bonusState.bonusUsed).toEqual(['hint']);
  });

  it('executes hourglass: adds 10s to global time and disables turn timer', () => {
    const game = createGame(baseConfig);
    const session = initBonusSession(baseConfig, ['hourglass', null]);
    const res = executeBonus(game, session, 'hourglass');

    expect(res.success).toBe(true);
    expect(res.bonusState.addedTimeSeconds).toBe(10);
    expect(res.bonusState.turnTimerDisabled).toBe(true);
    expect(res.bonusState.bonusUsed).toEqual(['hourglass']);
  });

  it('executes lock on valid free dot: updates grid and inactiveDots', () => {
    const game = createGame(baseConfig);
    const session = initBonusSession(baseConfig, ['lock', null]);
    const res = executeBonus(game, session, 'lock', { targetPoint: createPoint(3, 3) });

    expect(res.success).toBe(true);
    expect(getCell(res.gameState.grid, createPoint(3, 3))).toBe('inactive');
    expect(res.gameState.config.inactiveDots).toContainEqual({ row: 3, col: 3 });
    expect(res.bonusState.slots[0]?.used).toBe(true);
  });
});
