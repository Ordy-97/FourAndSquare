import type { Point, PlayerId } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import { getSquareBasePoints, isSquareCounted } from '../config/index.js';
import type { Square } from '../squares/index.js';
import { isPointInSquare } from '../squares/index.js';

export { isPointInSquare } from '../squares/index.js';

export function getGoldDots(config: LevelConfig): readonly Point[] {
  const dots: Point[] = [];
  for (const mod of config.modifiers ?? []) {
    if (mod.type === 'gold' && 'dots' in mod) {
      dots.push(...mod.dots);
    }
  }
  return Object.freeze(dots);
}

export function squareContainsGoldDot(square: Square, goldDots: readonly Point[]): boolean {
  return goldDots.some((goldDot) => isPointInSquare(square, goldDot));
}

export function computeSquareScore(
  square: Square,
  config: LevelConfig,
  goldDots?: readonly Point[],
): number {
  if (!isSquareCounted(square)) return 0;
  const base = getSquareBasePoints(square.size, config.squareSizes);
  const dots = goldDots ?? getGoldDots(config);
  return squareContainsGoldDot(square, dots) ? base * 2 : base;
}

export function computeCapturedGold(
  completedSquares: readonly Square[],
  goldDots: readonly Point[],
): Readonly<Record<PlayerId, readonly Point[]>> {
  const captured: Record<PlayerId, Point[]> = { player1: [], player2: [] };
  const capturedKeys = new Set<string>();

  for (const sq of completedSquares) {
    if (!isSquareCounted(sq)) continue;
    for (const gold of goldDots) {
      const key = `${gold.row},${gold.col}`;
      if (!capturedKeys.has(key) && isPointInSquare(sq, gold)) {
        capturedKeys.add(key);
        captured[sq.completedBy].push(gold);
      }
    }
  }

  return Object.freeze({
    player1: Object.freeze(captured.player1),
    player2: Object.freeze(captured.player2),
  });
}
