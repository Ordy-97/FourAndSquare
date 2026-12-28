import type { Point } from '../../grid/index.js';
import { evaluatesToTarget, type TargetEvalContext } from './targetEvaluator.js';

function findOrderWithIceDfs(
  ctx: TargetEvalContext,
  comb: readonly Point[],
  used: boolean[],
  order: Point[],
): readonly Point[] | null {
  if (order.length === comb.length) {
    return evaluatesToTarget(ctx, order) ? [...order] : null;
  }
  for (let i = 0; i < comb.length; i += 1) {
    const pt = comb[i];
    if (used[i] || !pt) continue;
    used[i] = true;
    order.push(pt);
    const hit = findOrderWithIceDfs(ctx, comb, used, order);
    order.pop();
    used[i] = false;
    if (hit) return hit;
  }
  return null;
}

function trySingleDoubleEnding(
  ctx: TargetEvalContext,
  comb: readonly Point[],
): readonly Point[] | null {
  for (let i = 0; i < comb.length; i += 1) {
    const last = comb[i];
    if (!last) continue;
    const candidate = [...comb.slice(0, i), ...comb.slice(i + 1), last];
    if (evaluatesToTarget(ctx, candidate)) return candidate;
  }
  return null;
}

function needsFullPermutation(ctx: TargetEvalContext, comb: readonly Point[]): boolean {
  const iceDots = ctx.iceDots ?? [];
  const combHasIce =
    iceDots.length > 0 && comb.some((p) => iceDots.some((d) => d.row === p.row && d.col === p.col));
  if (combHasIce) return true;
  return Boolean(ctx.doubleSquare && (ctx.doubleSquareCount ?? 1) > 1);
}

export function findValidPlayOrder(
  ctx: TargetEvalContext,
  comb: readonly Point[],
): readonly Point[] | null {
  if (evaluatesToTarget(ctx, comb)) return [...comb];
  const needsPerm = needsFullPermutation(ctx, comb);
  if (!needsPerm && ctx.doubleSquare && (ctx.doubleSquareCount ?? 1) === 1) {
    return trySingleDoubleEnding(ctx, comb);
  }
  if (needsPerm && comb.length <= 6) {
    return findOrderWithIceDfs(ctx, comb, new Array<boolean>(comb.length).fill(false), []);
  }
  return null;
}
