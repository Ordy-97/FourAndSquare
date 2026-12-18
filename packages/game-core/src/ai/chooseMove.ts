import type { Point } from '../grid/index.js';
import { pointsEqual, pointToKey } from '../grid/index.js';
import type { GameState } from '../turn/index.js';
import { legalMoves } from '../turn/index.js';
import type { RandomPort } from '../types.js';
import type { AiProfile, ChooseMoveOptions } from './types.js';
import { getActiveGoldDots, computeTideStatus } from '../modifiers/index.js';
import { isTiltedAllowed } from '../squares/index.js';
import { shouldAiPrioritizeGold } from './goldAi.js';
import { shouldAiPrioritizeTide } from './tideAi.js';
import {
  findConstructionMoves,
  findDefenseThreats,
  findForkMoves,
  findWinningMoves,
  scanGridSquares,
} from './priorities/index.js';
import type { MoveContext } from './moveTactics.js';
import { selectCandidate, tryAttack, tryDefense } from './moveTactics.js';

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

function createMoveContext(
  state: GameState,
  profile: AiProfile,
  random: RandomPort,
  options?: ChooseMoveOptions,
): MoveContext {
  const goldDots = getActiveGoldDots(state);
  const scanned = scanGridSquares(state.grid, state.activePlayer, state.completedSquares, {
    pointToHit: state.config.pointToHit,
    goldDots,
    allowTilted: isTiltedAllowed(state.config),
    squareSizes: state.config.squareSizes,
  });
  const tideStatus = computeTideStatus(
    state.config,
    state.tideTurnCount ?? 0,
    state.tideLevel ?? 0,
    state.movesCount + 1,
  );
  return {
    state,
    scanned,
    profile,
    random,
    options,
    goldDots,
    shouldPrioritizeGold: shouldAiPrioritizeGold(profile),
    warningDots: tideStatus?.warningDots ?? [],
    shouldPrioritizeTide: shouldAiPrioritizeTide(profile),
  };
}

function searchTacticalMove(ctx: MoveContext, allLegal: readonly Point[]): Point | null {
  const attack = tryAttack(ctx);
  if (attack) return attack;
  const nonAttack = filterOutMissedMoves(allLegal, findWinningMoves(ctx.scanned));

  const defense = tryDefense(ctx);
  if (defense) return defense;
  const safeLegal = filterOutMissedMoves(nonAttack, findDefenseThreats(ctx.scanned, false));

  const fork = tryFork(ctx);
  if (fork && safeLegal.some((p) => pointsEqual(p, fork))) return fork;

  const build = tryConstruction(ctx);
  if (build && safeLegal.some((p) => pointsEqual(p, build))) return build;

  return selectCandidate(safeLegal, ctx);
}

export function chooseMove(
  state: GameState,
  profile: AiProfile,
  random: RandomPort,
  options?: ChooseMoveOptions,
): Point | null {
  const allLegal = legalMoves(state);
  if (allLegal.length === 0 || state.endResult.isGameOver) return null;
  const ctx = createMoveContext(state, profile, random, options);
  return searchTacticalMove(ctx, allLegal);
}
