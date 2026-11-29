import { describe, expect, it } from 'vitest';
import { createGame } from '../turn/index.js';
import {
  ARENA_MAX_CONSECUTIVE_TIMEOUTS,
  applyArenaTimeout,
  buildArenaLevelConfig,
  resetPlayerTimeouts,
} from './index.js';

describe('arena matchRules', () => {
  it('builds a valid LevelConfig for open grid and target score modes', () => {
    const openCfg = buildArenaLevelConfig({
      stakeTier: 'classic',
      gridSize: 6,
      turnSeconds: 15,
      targetScore: 0,
    });
    expect(openCfg.nbCol).toBe(6);
    expect(openCfg.nbRow).toBe(6);
    expect(openCfg.turnTimer).toBe(15);
    expect(openCfg.mode).toBe('chronoTurn');
    expect(openCfg.victoryCondition).toBe('maxSquares');
    expect(openCfg.only).toBe(false);

    const targetCfg = buildArenaLevelConfig({
      stakeTier: 'discovery',
      gridSize: 5,
      turnSeconds: 10,
      targetScore: 3,
    });
    expect(targetCfg.mode).toBe('targetScore');
    expect(targetCfg.victoryCondition).toBe('targetScore');
    expect(targetCfg.totalPoint).toBe(3);
  });

  it('passes turn on timeout 1 and 2, and forfeits on 3rd consecutive timeout', () => {
    const cfg = buildArenaLevelConfig({
      stakeTier: 'classic',
      gridSize: 5,
      turnSeconds: 10,
      targetScore: 0,
    });
    let state = createGame(cfg);
    let timeouts = { player1: 0, player2: 0 };

    // 1st timeout for player1 -> passes to player2
    const t1 = applyArenaTimeout(state, timeouts);
    expect(t1.forfeitedBy).toBeNull();
    expect(t1.consecutiveTimeouts.player1).toBe(1);
    expect(t1.state.activePlayer).toBe('player2');
    state = t1.state;
    timeouts = { ...t1.consecutiveTimeouts };

    // player2 also times out once -> passes back to player1
    const t2p2 = applyArenaTimeout(state, timeouts);
    expect(t2p2.forfeitedBy).toBeNull();
    expect(t2p2.consecutiveTimeouts.player2).toBe(1);
    expect(t2p2.state.activePlayer).toBe('player1');
    state = t2p2.state;
    timeouts = { ...t2p2.consecutiveTimeouts };

    // 2nd timeout for player1
    const t2 = applyArenaTimeout(state, timeouts);
    expect(t2.forfeitedBy).toBeNull();
    expect(t2.consecutiveTimeouts.player1).toBe(2);
    state = t2.state;
    timeouts = { ...t2.consecutiveTimeouts };

    // Pass turn back via player2 timeout
    const t3p2 = applyArenaTimeout(state, timeouts);
    state = t3p2.state;
    timeouts = { ...t3p2.consecutiveTimeouts };

    // 3rd consecutive timeout for player1 -> forfeit!
    const t3 = applyArenaTimeout(state, timeouts);
    expect(t3.consecutiveTimeouts.player1).toBe(ARENA_MAX_CONSECUTIVE_TIMEOUTS);
    expect(t3.forfeitedBy).toBe('player1');
    expect(t3.winner).toBe('player2');
  });

  it('resets consecutive timeouts for a player when they play a move', () => {
    const reset = resetPlayerTimeouts({ player1: 2, player2: 1 }, 'player1');
    expect(reset).toEqual({ player1: 0, player2: 1 });
    expect(resetPlayerTimeouts({ player1: 0, player2: 1 }, 'player1')).toEqual({
      player1: 0,
      player2: 1,
    });
  });
});
