import {
  findOpponentThreats,
  isSquareStrictlyInside,
  type GameState,
  type Point,
  type Square,
} from '@fourandsquare/game-core';
import type { ReactionCandidate } from './reactionQueue.js';

export interface EvaluateMoveReactionsInput {
  readonly stateBefore: GameState;
  readonly stateAfter: GameState;
  readonly move: Point;
  readonly closedSquares: readonly Square[];
  readonly hasClosed3x3Before: boolean;
  readonly bestMovesBefore: number | null;
  readonly currentWinStreak: number;
}

function checkRecordAndVictoryRewards(
  input: EvaluateMoveReactionsInput,
  out: ReactionCandidate[],
): void {
  const { stateAfter, closedSquares, bestMovesBefore, currentWinStreak } = input;
  if (!stateAfter.endResult.isGameOver || !stateAfter.endResult.isVictory) return;
  if (bestMovesBefore !== null && stateAfter.movesCount < bestMovesBefore) {
    out.push({ kind: 'record_broken', tone: 'success' });
  }
  if (!stateAfter.config.only && stateAfter.scores.player2 === 0 && closedSquares.length > 0) {
    out.push({ kind: 'flawless', tone: 'success' });
  }
  if (currentWinStreak + 1 >= 3) {
    out.push({ kind: 'streak', params: { count: currentWinStreak + 1 }, tone: 'warning' });
  }
}

function checkCombatHighlights(input: EvaluateMoveReactionsInput, out: ReactionCandidate[]): void {
  const { stateBefore, stateAfter, move } = input;
  const score = stateBefore.scores;
  if (
    !stateBefore.config.only &&
    score.player1 < score.player2 &&
    stateAfter.scores.player1 >= stateAfter.scores.player2
  ) {
    out.push({ kind: 'comeback', tone: 'primary' });
  }
  const target = stateBefore.config.totalPoint;
  if (stateBefore.config.only || target <= 0 || score.player2 < target - 1) return;
  const threats = findOpponentThreats(stateBefore, 'player2');
  if (threats.some((pt) => pt.row === move.row && pt.col === move.col)) {
    out.push({ kind: 'close_call', tone: 'secondary' });
  }
}

export function evaluateMoveReactions(input: EvaluateMoveReactionsInput): {
  readonly reactions: readonly ReactionCandidate[];
  readonly closed3x3Now: boolean;
} {
  const { stateBefore, closedSquares, hasClosed3x3Before } = input;
  const out: ReactionCandidate[] = [];
  const closed3x3Now = closedSquares.some((sq) => sq.size >= 3);
  if (closed3x3Now && !hasClosed3x3Before) {
    out.push({ kind: 'first_3x3', tone: 'warning' });
  }
  const hasNested = closedSquares.some((sq) =>
    stateBefore.completedSquares.some((outer) => isSquareStrictlyInside(sq, outer)),
  );
  if (hasNested) out.push({ kind: 'nested_square', tone: 'primary' });
  if (closedSquares.length >= 2) {
    out.push({ kind: 'combo', params: { count: closedSquares.length }, tone: 'warning' });
  }
  checkCombatHighlights(input, out);
  checkRecordAndVictoryRewards(input, out);
  return { reactions: out, closed3x3Now };
}
