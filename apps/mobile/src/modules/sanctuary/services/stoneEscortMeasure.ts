import { SANCTUARY_BUILD_TIMINGS } from '../config/sanctuaryConfig.js';
import type { StoneEscortParams } from './stoneEscortAnimation.js';

export interface EscortCoords {
  readonly count: number;
  readonly endDocX: number;
  readonly endDocY: number;
  readonly startScrollY: number;
  readonly endScrollY: number;
  readonly startDocX: number;
  readonly startDocY: number;
  readonly immediateScroll: boolean;
  readonly emergeMs: number;
  readonly escortMs: number;
}

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack = (t: number) =>
  1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

function measureTargetBounds(chapterId: string) {
  const sancEl = document.querySelector(`[data-chapter-id="${chapterId}"]`);
  const sancRect = sancEl?.getBoundingClientRect();
  const initialScrollY = window.scrollY;
  const endDocX = sancRect ? sancRect.left + sancRect.width * 0.5 : window.innerWidth * 0.5;
  const endDocY = sancRect
    ? sancRect.top + sancRect.height * 0.36 + initialScrollY
    : initialScrollY + window.innerHeight * 0.5;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const endScrollY = clamp(endDocY - window.innerHeight * 0.42, 0, maxScroll);
  return { initialScrollY, endDocX, endDocY, endScrollY };
}

function findSourceNodeRect(fromLevelNumber?: number): DOMRect | null {
  if (fromLevelNumber) {
    return (
      document
        .querySelector(`[data-testid="level-node-${fromLevelNumber}"]`)
        ?.getBoundingClientRect() ?? null
    );
  }
  const pawn = document.querySelector('[data-testid="player-pawn"]');
  const host = pawn?.parentElement?.querySelector('[data-testid^="level-node-"]');
  return host?.getBoundingClientRect() ?? null;
}

function measureSourceCoords(
  params: StoneEscortParams,
  bounds: ReturnType<typeof measureTargetBounds>,
) {
  const srcRect = findSourceNodeRect(params.fromLevelNumber);
  const threshold = window.innerHeight * SANCTUARY_BUILD_TIMINGS.longDistanceScreens;
  const far = Math.abs(bounds.endScrollY - bounds.initialScrollY) > threshold;
  const immediateScroll = Boolean(far || !srcRect);
  const startScrollY = immediateScroll ? bounds.endScrollY : bounds.initialScrollY;
  const fromNode = !immediateScroll && srcRect ? srcRect : null;
  const startDocX = fromNode ? fromNode.left + fromNode.width * 0.5 : bounds.endDocX;
  const startDocY = fromNode
    ? fromNode.top + fromNode.height * 0.5 + bounds.initialScrollY
    : bounds.endScrollY + window.innerHeight * 0.14;
  return { immediateScroll, startScrollY, startDocX, startDocY };
}

export function measureEscortCoords(params: StoneEscortParams): EscortCoords | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  const bounds = measureTargetBounds(params.chapterId);
  const src = measureSourceCoords(params, bounds);
  const dist = Math.abs(bounds.endDocY - src.startDocY);
  const escortMs = params.isShortVersion
    ? clamp(Math.round(dist * 1.3), 850, 1100)
    : clamp(Math.round(dist * 1.9), 1200, 1650);
  return {
    count: params.stoneElements.length,
    endDocX: bounds.endDocX,
    endDocY: bounds.endDocY,
    endScrollY: bounds.endScrollY,
    ...src,
    emergeMs: params.isShortVersion ? 220 : 320,
    escortMs,
  };
}
