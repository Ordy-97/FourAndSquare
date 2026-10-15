import { describe, expect, it } from 'vitest';
import { createInitialSession } from './modules/game/index.js';

describe('mobile game session', () => {
  it('creates initial session with player1', () => {
    const session = createInitialSession();
    expect(session.activePlayer).toBe('player1');
    expect(session.scorePlayer1).toBe(0);
    expect(session.scorePlayer2).toBe(0);
  });
});
