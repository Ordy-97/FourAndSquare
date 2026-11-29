import { canAnyPlayerFormSquare, detectNewSquares, isGridFull } from './engineEndgame.ts';
import {
  STAKE_TIERS,
  type ArenaEndReason,
  type ArenaGameState,
  type ArenaStakeTierId,
  type CellState,
  type PlayerId,
  type Point,
  type Square,
} from './types.ts';

export function createArenaGameState(
  gridSize: number,
  turnSeconds: number,
  targetScore: number,
): ArenaGameState {
  const cells: CellState[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => 'empty' as CellState),
  );
  return {
    gridSize,
    turnSeconds,
    targetScore,
    cells,
    activePlayer: 'player1',
    movesCount: 0,
    scores: { player1: 0, player2: 0 },
    completedSquares: [],
    isGameOver: false,
    endReason: null,
    winner: null,
  };
}

function resolveScoreWinner(scores: Readonly<Record<PlayerId, number>>): PlayerId | 'draw' {
  if (scores.player1 > scores.player2) return 'player1';
  if (scores.player2 > scores.player1) return 'player2';
  return 'draw';
}

function evaluateEndState(
  cells: readonly (readonly CellState[])[],
  scores: Readonly<Record<PlayerId, number>>,
  completedSquares: readonly Square[],
  targetScore: number,
): { isGameOver: boolean; endReason: ArenaEndReason | null; winner: PlayerId | 'draw' | null } {
  if (targetScore > 0) {
    if (scores.player1 >= targetScore) {
      return { isGameOver: true, endReason: 'targetScoreReached', winner: 'player1' };
    }
    if (scores.player2 >= targetScore) {
      return { isGameOver: true, endReason: 'targetScoreReached', winner: 'player2' };
    }
  }
  if (isGridFull(cells)) {
    return { isGameOver: true, endReason: 'gridFull', winner: resolveScoreWinner(scores) };
  }
  if (!canAnyPlayerFormSquare(cells, completedSquares)) {
    return {
      isGameOver: true,
      endReason: 'noPotentialSquares',
      winner: resolveScoreWinner(scores),
    };
  }
  return { isGameOver: false, endReason: null, winner: null };
}

function buildNextCells(cells: readonly (readonly CellState[])[], move: Point, player: PlayerId) {
  return cells.map((r, rIdx) =>
    rIdx === move.row ? r.map((c, cIdx) => (cIdx === move.col ? player : c)) : r,
  );
}

export function applyArenaMove(
  state: ArenaGameState,
  move: Point,
): { state: ArenaGameState; newSquares: readonly Square[]; extraTurn: boolean } {
  if (state.isGameOver) throw new Error('GAME_ALREADY_OVER');
  if (state.cells[move.row]?.[move.col] !== 'empty') throw new Error('ILLEGAL_MOVE');

  const player = state.activePlayer;
  const nextCells = buildNextCells(state.cells, move, player);
  const newSquares = detectNewSquares(nextCells, move, player, state.completedSquares);
  const extraTurn = newSquares.length > 0;
  const nextPlayer: PlayerId = extraTurn ? player : player === 'player1' ? 'player2' : 'player1';
  const nextScores = { ...state.scores, [player]: state.scores[player] + newSquares.length };
  const nextCompleted = [...state.completedSquares, ...newSquares];
  const nextMovesCount = player === 'player1' ? state.movesCount + 1 : state.movesCount;
  const end = evaluateEndState(nextCells, nextScores, nextCompleted, state.targetScore);

  return {
    state: {
      ...state,
      cells: nextCells,
      activePlayer: nextPlayer,
      movesCount: nextMovesCount,
      scores: nextScores,
      completedSquares: nextCompleted,
      ...end,
    },
    newSquares,
    extraTurn,
  };
}

export function skipArenaTurn(state: ArenaGameState): ArenaGameState {
  if (state.isGameOver) return state;
  const nextPlayer: PlayerId = state.activePlayer === 'player1' ? 'player2' : 'player1';
  const nextMovesCount = state.activePlayer === 'player1' ? state.movesCount + 1 : state.movesCount;
  return { ...state, activePlayer: nextPlayer, movesCount: nextMovesCount };
}

export function computeSettlement(
  tierId: ArenaStakeTierId,
  winner: PlayerId | 'draw',
  scores: Readonly<Record<PlayerId, number>>,
  reason: ArenaEndReason,
) {
  const tier = STAKE_TIERS[tierId];
  const s1 = scores.player1;
  const s2 = scores.player2;
  if (winner === 'draw') {
    return {
      tierId,
      stakeAmount: tier.stake,
      potAmount: tier.pot,
      winner: 'draw' as const,
      reason,
      player1: { coinsPayout: tier.stake, coinsNet: 0, xpGain: s1 * tier.drawXpFactor },
      player2: { coinsPayout: tier.stake, coinsNet: 0, xpGain: s2 * tier.drawXpFactor },
    };
  }
  const p1Won = winner === 'player1';
  return {
    tierId,
    stakeAmount: tier.stake,
    potAmount: tier.pot,
    winner,
    reason,
    player1: {
      coinsPayout: p1Won ? tier.pot : 0,
      coinsNet: (p1Won ? tier.pot : 0) - tier.stake,
      xpGain: s1 * (p1Won ? tier.winXpFactor : tier.lossXpFactor),
    },
    player2: {
      coinsPayout: p1Won ? 0 : tier.pot,
      coinsNet: (p1Won ? 0 : tier.pot) - tier.stake,
      xpGain: s2 * (p1Won ? tier.lossXpFactor : tier.winXpFactor),
    },
  };
}
