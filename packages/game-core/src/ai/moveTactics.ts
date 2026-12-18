import type { Point } from '../grid/index.js';
import type { GameState } from '../turn/index.js';
import type { RandomPort } from '../types.js';
import type { AiProfile, ChooseMoveOptions } from './types.js';
import type { ScannedSquare } from './priorities/index.js';
import {
  findComboMoves,
  findDefenseThreats,
  findWinningMoves,
  pickRandomMove,
} from './priorities/index.js';
import { pickGoldCandidate } from './goldAi.js';
import { findTideUrgentWinningMoves, pickTideCandidate } from './tideAi.js';

export interface MoveContext {
  readonly state: GameState;
  readonly scanned: readonly ScannedSquare[];
  readonly profile: AiProfile;
  readonly random: RandomPort;
  readonly options?: ChooseMoveOptions;
  readonly goldDots: readonly Point[];
  readonly shouldPrioritizeGold: boolean;
  readonly warningDots?: readonly Point[];
  readonly shouldPrioritizeTide?: boolean;
}

export function selectCandidate(candidates: readonly Point[], ctx: MoveContext): Point | null {
  if (candidates.length === 0) return null;
  if (ctx.shouldPrioritizeTide && ctx.warningDots && ctx.warningDots.length > 0) {
    const urgentMoves = findTideUrgentWinningMoves(ctx.scanned, ctx.warningDots);
    const tideCandidate = pickTideCandidate(candidates, urgentMoves);
    if (tideCandidate) return tideCandidate;
  }
  if (ctx.shouldPrioritizeGold) {
    const goldCandidate = pickGoldCandidate(candidates, ctx.goldDots);
    if (goldCandidate) return goldCandidate;
  }
  return ctx.profile.id === 'hard'
    ? (candidates[0] ?? null)
    : pickRandomMove(candidates, ctx.random);
}

export function tryAttack(ctx: MoveContext): Point | null {
  const winningMoves = findWinningMoves(ctx.scanned, ctx.shouldPrioritizeGold);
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
        squareSizes: ctx.state.config.squareSizes,
      },
      ctx.scanned,
    );
    if (combos.length > 0) return selectCandidate(combos, ctx);
  }
  return selectCandidate(winningMoves, ctx);
}

export function tryDefense(ctx: MoveContext): Point | null {
  const threats = findDefenseThreats(
    ctx.scanned,
    ctx.profile.hasPerceptionBias,
    ctx.shouldPrioritizeGold,
  );
  if (threats.length === 0) return null;
  const delta = ctx.options?.defenseDelta ?? -(ctx.options?.defenseMalus ?? 0);
  const effectiveDefense = Math.max(0, Math.min(1, ctx.profile.defenseRate + delta));
  if (ctx.random.next() >= effectiveDefense) return null;
  return threats[0] ?? null;
}
