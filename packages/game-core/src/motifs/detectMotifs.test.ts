import { describe, expect, it } from 'vitest';
import {
  applyMove,
  createGame,
  executeBonus,
  initBonusSession,
  parseLevelConfig,
} from '../index.js';
import type { GameState, Point } from '../index.js';
import { detectMotifs } from './detectMotifs.js';

function playSequence(
  initial: GameState,
  moves: readonly Point[],
): { history: GameState[]; finalState: GameState } {
  const history: GameState[] = [];
  let state = initial;
  for (const move of moves) {
    history.push(state);
    state = applyMove(state, move).state;
  }
  return { history, finalState: state };
}

describe('detectMotifs — spatial and tactical motifs', () => {
  it('detects nested when player closes a square containing their own smaller square', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      preList: [
        { point: { row: 1, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 3 }, player: 'player1' },
        { point: { row: 3, col: 0 }, player: 'player1' },
      ],
    });
    const { history, finalState } = playSequence(createGame(cfg), [
      { row: 2, col: 2 },
      { row: 3, col: 3 },
    ]);
    const ids = detectMotifs(history, finalState).map((m) => m.motifId);
    expect(ids).toContain('nested');
  });

  it('detects fork when a local move creates 2+ closable threats', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 2 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
      ],
    });
    // Playing (1,1) leaves both [0..1,0..1] and [0..1,1..2] one move from closing.
    const { history, finalState } = playSequence(createGame(cfg), [{ row: 1, col: 1 }]);
    const ids = detectMotifs(history, finalState).map((m) => m.motifId);
    expect(ids).toContain('fork');
  });

  it('detects chain when 3+ squares are closed in the same turn', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 2 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 0 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
      ],
    });
    // Closing (1,1) completes (0,0)-(1,1) AND (0,1)-(1,2) AND (1,0)-(2,1) simultaneously? Wait:
    // (0,0)-(1,1) needs (1,1); (0,1)-(1,2) needs (1,1); (1,0)-(2,1) needs (1,1) => 3 squares in 1 move!
    const { history, finalState } = playSequence(createGame(cfg), [{ row: 1, col: 1 }]);
    const ids = detectMotifs(history, finalState).map((m) => m.motifId);
    expect(ids).toContain('chain');
  });

  it('detects giant when player closes a size >= 4 square', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 0 }, player: 'player1' },
      ],
    });
    const { history, finalState } = playSequence(createGame(cfg), [{ row: 4, col: 4 }]);
    const ids = detectMotifs(history, finalState).map((m) => m.motifId);
    expect(ids).toContain('giant');
  });

  it('excludes undone moves via Undo bonus', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 0 }, player: 'player1' },
      ],
    });
    const s0 = createGame(cfg);
    let bonus = initBonusSession(cfg, ['undo', null]);
    const r1 = applyMove(s0, { row: 4, col: 4 });
    bonus = { ...bonus, history: [...bonus.history, s0] };
    expect(detectMotifs(bonus.history, r1.state).map((m) => m.motifId)).toContain('giant');

    const undone = executeBonus(r1.state, bonus, 'undo');
    const r2 = applyMove(undone.gameState, { row: 1, col: 1 });
    const history2 = [...undone.bonusState.history, undone.gameState];
    expect(detectMotifs(history2, r2.state).map((m) => m.motifId)).not.toContain('giant');
  });
});
