import {
  canAnyPlayerFormSquare,
  detectNewSquares,
  getSquarePoints,
  isGridFull,
} from './engineEndgame.ts';
import {
  type ArenaEndReason,
  type ArenaGameState,
  type CellState,
  type PlayerId,
  type Point,
  type Square,
  type SquareSizesConfig,
} from './types.ts';
export { computeSettlement } from './settlement.ts';

export function createArenaGameState(
  gridSize: number,
  turnSeconds: number,
  targetScore: number,
  terrainOpts?: {
    readonly gridRows?: number;
    readonly gridCols?: number;
    readonly squareSizes?: SquareSizesConfig;
  },
): ArenaGameState {
  const rows = terrainOpts?.gridRows ?? gridSize;
  const cols = terrainOpts?.gridCols ?? gridSize;
  const cells: CellState[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'empty' as CellState),
  );
  return {
    gridSize,
    ...(rows !== gridSize ? { gridRows: rows } : {}),
    ...(cols !== gridSize ? { gridCols: cols } : {}),
    ...(terrainOpts?.squareSizes ? { squareSizes: terrainOpts.squareSizes } : {}),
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

function evaluateEndState(p: {
  readonly cells: readonly (readonly CellState[])[];
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly completedSquares: readonly Square[];
  readonly targetScore: number;
  readonly squareSizes?: SquareSizesConfig;
}): { isGameOver: boolean; endReason: ArenaEndReason | null; winner: PlayerId | 'draw' | null } {
  if (p.targetScore > 0) {
    if (p.scores.player1 >= p.targetScore)
      return { isGameOver: true, endReason: 'targetScoreReached', winner: 'player1' };
    if (p.scores.player2 >= p.targetScore)
      return { isGameOver: true, endReason: 'targetScoreReached', winner: 'player2' };
  }
  if (isGridFull(p.cells))
    return { isGameOver: true, endReason: 'gridFull', winner: resolveScoreWinner(p.scores) };
  if (!canAnyPlayerFormSquare(p.cells, p.completedSquares, p.squareSizes)) {
    return {
      isGameOver: true,
      endReason: 'noPotentialSquares',
      winner: resolveScoreWinner(p.scores),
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
  const newSquares = detectNewSquares(nextCells, move, player, {
    existingSquares: state.completedSquares,
    squareSizes: state.squareSizes,
  });
  const counted = newSquares.filter((sq) => sq.counted !== false);
  const extraTurn = counted.length > 0;
  const addedScore = counted.reduce((sum, sq) => sum + getSquarePoints(sq, state.squareSizes), 0);
  const nextPlayer: PlayerId = extraTurn ? player : player === 'player1' ? 'player2' : 'player1';
  const nextScores = { ...state.scores, [player]: state.scores[player] + addedScore };
  const nextCompleted = [...state.completedSquares, ...newSquares];
  const nextMovesCount = player === 'player1' ? state.movesCount + 1 : state.movesCount;
  const end = evaluateEndState({
    cells: nextCells,
    scores: nextScores,
    completedSquares: nextCompleted,
    targetScore: state.targetScore,
    squareSizes: state.squareSizes,
  });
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
