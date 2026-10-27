import type { Point } from '../grid/index.js';
import { pointsEqual, pointToKey } from '../grid/index.js';
import type { GameState } from '../turn/index.js';
import { legalMoves } from '../turn/index.js';
import type { RandomPort } from '../types.js';
import type { AiProfile, ChooseMoveOptions } from './types.js';
import type { ScannedSquare } from './priorities/index.js';
import {
  findComboMoves,
  findConstructionMoves,
  findDefenseThreats,
  findForkMoves,
  findWinningMoves,
  pickRandomMove,
  scanGridSquares,
} from './priorities/index.js';

interface MoveContext {
  readonly state: GameState;
  readonly scanned: readonly ScannedSquare[];
  readonly profile: AiProfile;
  readonly random: RandomPort;
  readonly options?: ChooseMoveOptions;
}

function selectCandidate(candidates: readonly Point[], ctx: MoveContext): Point | null {
  if (candidates.length === 0) return null;
  return ctx.profile.id === 'hard'
    ? (candidates[0] ?? null)
    : pickRandomMove(candidates, ctx.random);
}

function tryAttack(ctx: MoveContext): Point | null {
  const winningMoves = findWinningMoves(ctx.scanned);
  if (winningMoves.length === 0) return null;
  const baseRate = Math.max(
    0,
    Math.min(1, ctx.profile.attackRate + (ctx.options?.attackDelta ?? 0)),
  );
  const isAnti = ctx.options?.isExtraTurn && ctx.profile.isAntiFrustrationActive;
  const rate = isAnti ? baseRate / 2 : baseRate;
  if (ctx.random.next() >= rate) return null;
  if (ctx.profile.allowCombos) {
    const combos = findComboMoves(
      {
        grid: ctx.state.grid,
        player: ctx.state.activePlayer,
        completedSquares: ctx.state.completedSquares,
        pointToHit: ctx.state.config.pointToHit,
      },
      ctx.scanned,
    );
    if (combos.length > 0) return selectCandidate(combos, ctx);
  }
  return selectCandidate(winningMoves, ctx);
}

function tryDefense(ctx: MoveContext): Point | null {
  const threats = findDefenseThreats(ctx.scanned, ctx.profile.hasPerceptionBias);
  if (threats.length === 0) return null;
  const delta = ctx.options?.defenseDelta ?? -(ctx.options?.defenseMalus ?? 0);
  const effectiveDefense = Math.max(0, Math.min(1, ctx.profile.defenseRate + delta));
  if (ctx.random.next() >= effectiveDefense) return null;
  return threats[0] ?? null;
}

function tryFork(ctx: MoveContext): Point | null {
  if (!ctx.profile.allowForks) return null;
  const forks = findForkMoves(ctx.scanned, ctx.profile.forksSmallSquaresOnly);
  return selectCandidate(forks, ctx);
}

function tryConstruction(ctx: MoveContext): Point | null {
  if (ctx.profile.constructionStrategy === 'random') return null;
  if (
    ctx.profile.constructionRandomWeight > 0 &&
    ctx.random.next() < ctx.profile.constructionRandomWeight
  ) {
    return null;
  }
  const moves = findConstructionMoves(ctx.profile.constructionStrategy, ctx.scanned);
  return selectCandidate(moves, ctx);
}

function filterOutMissedMoves(
  candidates: readonly Point[],
  missed: readonly Point[],
): readonly Point[] {
  if (missed.length === 0) {
    return candidates;
  }
  const missedKeys = new Set(missed.map(pointToKey));
  const filtered = candidates.filter((p) => !missedKeys.has(pointToKey(p)));
  return filtered.length > 0 ? filtered : candidates;
}

export function chooseMove(
  state: GameState,
  profile: AiProfile,
  random: RandomPort,
  options?: ChooseMoveOptions,
): Point | null {
  const allLegal = legalMoves(state);
  if (allLegal.length === 0 || state.endResult.isGameOver) {
    return null;
  }

  const scanned = scanGridSquares(
    state.grid,
    state.activePlayer,
    state.completedSquares,
    state.config.pointToHit,
  );

  const ctx: MoveContext = { state, scanned, profile, random, options };

  const attackMove = tryAttack(ctx);
  if (attackMove) return attackMove;

  const nonAttackLegal = filterOutMissedMoves(allLegal, findWinningMoves(scanned));

  const defenseMove = tryDefense(ctx);
  if (defenseMove) return defenseMove;

  const nonThreatLegal = filterOutMissedMoves(nonAttackLegal, findDefenseThreats(scanned, false));

  const forkMove = tryFork(ctx);
  if (forkMove && nonThreatLegal.some((p) => pointsEqual(p, forkMove))) {
    return forkMove;
  }

  const constructionMove = tryConstruction(ctx);
  if (constructionMove && nonThreatLegal.some((p) => pointsEqual(p, constructionMove))) {
    return constructionMove;
  }

  return selectCandidate(nonThreatLegal, ctx);
}
