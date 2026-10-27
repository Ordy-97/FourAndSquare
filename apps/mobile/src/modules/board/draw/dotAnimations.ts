import type { Point } from '@fourandsquare/game-core';
import {
  computeProgress,
  easeOutCubic,
  isReducedMotionPreferred,
  type PointAnimation,
  type PointShakeAnimation,
} from '../animations/index.js';
import type { PixelPoint } from '../geometry/index.js';

export function resolvePointScale(
  pt: Point,
  animations?: readonly (PointAnimation | PointShakeAnimation)[],
): number {
  if (!animations || animations.length === 0 || isReducedMotionPreferred()) return 1;
  const anim = animations.find(
    (a): a is PointAnimation =>
      a.type === 'point_placed' && a.point.row === pt.row && a.point.col === pt.col,
  );
  if (!anim) return 1;
  return easeOutCubic(computeProgress(anim.startMs, Date.now(), anim.durationMs));
}

export function resolvePointOffset(
  pt: Point,
  animations?: readonly (PointAnimation | PointShakeAnimation)[],
): PixelPoint {
  if (!animations || animations.length === 0 || isReducedMotionPreferred()) return { x: 0, y: 0 };
  const shake = animations.find(
    (a): a is PointShakeAnimation =>
      a.type === 'point_shake' && a.point.row === pt.row && a.point.col === pt.col,
  );
  if (!shake) return { x: 0, y: 0 };
  const p = computeProgress(shake.startMs, Date.now(), shake.durationMs);
  return { x: Math.sin(p * Math.PI * 8) * (1 - p) * 3.5, y: 0 };
}
