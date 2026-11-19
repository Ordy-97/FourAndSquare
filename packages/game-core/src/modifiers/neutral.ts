import type { Point } from '../grid/index.js';
import { pointsEqual } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';

function addPointIfNew(pt: Point, dots: Point[], seen: Set<string>): void {
  const key = `${pt.row},${pt.col}`;
  if (!seen.has(key)) {
    seen.add(key);
    dots.push(pt);
  }
}

function collectFromPreList(config: Partial<LevelConfig>, dots: Point[], seen: Set<string>): void {
  for (const pre of config.preList ?? []) {
    if (pre.player === 'neutral') {
      addPointIfNew(pre.point, dots, seen);
    }
  }
}

function collectFromModifiers(
  config: Partial<LevelConfig>,
  dots: Point[],
  seen: Set<string>,
): void {
  for (const mod of config.modifiers ?? []) {
    if (mod.type === 'neutral' && 'dots' in mod) {
      for (const pt of mod.dots) {
        addPointIfNew(pt, dots, seen);
      }
    }
  }
}

export function getNeutralDots(config?: Partial<LevelConfig>): readonly Point[] {
  if (!config) return Object.freeze([]);
  const dots: Point[] = [];
  const seen = new Set<string>();
  collectFromPreList(config, dots, seen);
  collectFromModifiers(config, dots, seen);
  return Object.freeze(dots);
}

export function isNeutralDot(point: Point, neutralDots: readonly Point[]): boolean {
  return neutralDots.some((nd) => pointsEqual(nd, point));
}
