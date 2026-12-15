import type { MotifId } from '../config/index.js';
import type { PlayerId } from '../grid/index.js';
import { applyMove } from '../turn/applyMove.js';
import type { GameState } from '../turn/types.js';
import {
  countBlockedOpponentSquares,
  hasNestedOwnSquare,
  isForkMove,
  isOpponentLeadAtLeast,
  normalizeHistory,
} from './motifDetectors.js';
import type {
  DetectedMotif,
  MotifDetectionContext,
  MotifHistoryStep,
  MotifTransition,
} from './types.js';

const GIANT_MIN_SIZE = 4;
const WALL_MIN_BLOCKS = 3;
const CHAIN_MIN_SQUARES = 3;
const GOLD_MIN_CAPTURED = 3;
const COMEBACK_MIN_DEFICIT = 2;

interface ReplayCounters {
  nested: number;
  fork: number;
  chain: number;
  giant: number;
  blockedOpponentSquares: number;
  sawDeficit2: boolean;
  turnSquareStreak: number;
}

function resolveMoveSquares(t: MotifTransition, localPlayer: PlayerId) {
  if (t.stateBefore.activePlayer !== localPlayer) return [];
  if (t.stateAfter) {
    const prevCount = t.stateBefore.completedSquares.length;
    return t.stateAfter.completedSquares
      .slice(prevCount)
      .filter((sq) => sq.completedBy === localPlayer && sq.counted !== false);
  }
  return applyMove(t.stateBefore, t.move).newSquares.filter(
    (sq) => sq.completedBy === localPlayer && sq.counted !== false,
  );
}

function stepCounters(c: ReplayCounters, t: MotifTransition, localPlayer: PlayerId): void {
  if (isOpponentLeadAtLeast(t.stateBefore, localPlayer, COMEBACK_MIN_DEFICIT)) {
    c.sawDeficit2 = true;
  }
  if (t.stateAfter && isOpponentLeadAtLeast(t.stateAfter, localPlayer, COMEBACK_MIN_DEFICIT)) {
    c.sawDeficit2 = true;
  }
  if (t.stateBefore.activePlayer !== localPlayer) {
    c.turnSquareStreak = 0;
    return;
  }
  if (isForkMove(t.stateBefore, t.move, localPlayer)) c.fork += 1;
  c.blockedOpponentSquares += countBlockedOpponentSquares(t.stateBefore, t.move, localPlayer);

  const playerSquares = resolveMoveSquares(t, localPlayer);
  if (hasNestedOwnSquare(playerSquares, t.stateBefore.completedSquares, localPlayer)) c.nested += 1;
  if (playerSquares.some((sq) => sq.size >= GIANT_MIN_SIZE)) c.giant += 1;

  c.turnSquareStreak = playerSquares.length > 0 ? c.turnSquareStreak + playerSquares.length : 0;
  if (c.turnSquareStreak >= CHAIN_MIN_SQUARES) c.chain += 1;
}

function isWonByLocalPlayer(finalState: GameState, localPlayer: PlayerId): boolean {
  if (!finalState.endResult.isGameOver) return false;
  if (finalState.endResult.winner === localPlayer) return true;
  return (
    localPlayer === 'player1' &&
    !finalState.endResult.winner &&
    Boolean(finalState.endResult.isVictory)
  );
}

function collectResult(
  c: ReplayCounters,
  finalState: GameState,
  localPlayer: PlayerId,
  bonusUsedCount: number,
): DetectedMotif[] {
  const won = isWonByLocalPlayer(finalState, localPlayer);
  const goldCount = finalState.capturedGold?.[localPlayer]?.length ?? 0;
  const pairs: Array<readonly [MotifId, number]> = [
    ['nested', c.nested],
    ['fork', c.fork],
    ['chain', c.chain],
    ['giant', c.giant],
    ['wall', Number(c.blockedOpponentSquares >= WALL_MIN_BLOCKS)],
    ['cool', Number(won && bonusUsedCount === 0)],
    ['gold', Number(goldCount >= GOLD_MIN_CAPTURED)],
    ['comeback', Number(won && c.sawDeficit2)],
  ];
  return pairs.filter(([, count]) => count > 0).map(([motifId, count]) => ({ motifId, count }));
}

export function detectMotifs(
  history: readonly MotifHistoryStep[],
  finalState: GameState,
  context: MotifDetectionContext = {},
): readonly DetectedMotif[] {
  const localPlayer = context.localPlayer ?? 'player1';
  const counters: ReplayCounters = {
    nested: 0,
    fork: 0,
    chain: 0,
    giant: 0,
    blockedOpponentSquares: 0,
    sawDeficit2: Boolean(
      context.initialState &&
      isOpponentLeadAtLeast(context.initialState, localPlayer, COMEBACK_MIN_DEFICIT),
    ),
    turnSquareStreak: 0,
  };
  for (const transition of normalizeHistory(history, finalState)) {
    stepCounters(counters, transition, localPlayer);
  }
  return collectResult(counters, finalState, localPlayer, context.bonusUsed?.length ?? 0);
}
