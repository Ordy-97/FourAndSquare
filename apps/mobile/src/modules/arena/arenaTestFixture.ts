import type { ArenaRoom } from './model/index.js';

const BASE_GAME_STATE = {
  gridSize: 5 as const,
  turnSeconds: 15 as const,
  targetScore: 3 as const,
  cells: Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => 'empty' as const)),
  activePlayer: 'player1' as const,
  movesCount: 6,
  scores: { player1: 3, player2: 1 },
  completedSquares: [],
};

const BASE_ROOM_FIELDS = {
  id: 'r1',
  code: 'K7M3',
  stakeTier: 'classic' as const,
  stakeAmount: 200,
  potAmount: 400,
  gridSize: 5 as const,
  turnSeconds: 15 as const,
  targetScore: 3 as const,
  hostId: 'p1',
  guestId: 'p2',
  hostPseudo: 'Alice',
  hostAvatar: 'astra',
  guestPseudo: 'Bob',
  guestAvatar: 'cobalt',
  readyGuest: false,
  stateVersion: 10,
  activePlayer: 'player1' as const,
  movesCount: 6,
  turnDeadlineAt: null,
  consecutiveTimeouts: { player1: 0, player2: 0 },
  disconnectedPlayer: null,
  disconnectDeadlineAt: null,
  rematchHostReady: false,
  rematchGuestReady: true,
  rematchRoomCode: null,
  settlement: {
    tierId: 'classic' as const,
    stakeAmount: 200,
    potAmount: 400,
    winner: 'player1' as const,
    reason: 'targetScoreReached' as const,
    player1: { coinsPayout: 400, coinsNet: 200, xpGain: 150 },
    player2: { coinsPayout: 0, coinsNet: -200, xpGain: 10 },
  },
};

export function makeArenaTestRoom(status: 'waiting' | 'ready' | 'playing' | 'finished'): ArenaRoom {
  const finished = status === 'finished';
  const endReason = finished ? ('targetScoreReached' as const) : null;
  const winner = finished ? ('player1' as const) : null;
  return {
    ...BASE_ROOM_FIELDS,
    status,
    readyHost: status === 'ready',
    gameState: { ...BASE_GAME_STATE, isGameOver: finished, endReason, winner },
    endReason,
    winner,
  };
}
