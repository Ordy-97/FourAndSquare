import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  lerp,
  measureEscortCoords,
  type EscortCoords,
} from './stoneEscortMeasure.js';

export interface StoneEscortParams {
  readonly chapterId: string;
  readonly fromLevelNumber?: number;
  readonly isShortVersion?: boolean;
  readonly stoneElements: readonly (HTMLElement | null)[];
  readonly onLaunch?: () => void;
  readonly onStoneLand?: (index: number) => void;
  readonly onComplete: () => void;
}

function positionEmergingStones(
  elements: readonly (HTMLElement | null)[],
  coords: EscortCoords,
  p: number,
  curScrollY: number,
): void {
  const scale = 0.5 + 0.5 * easeOutBack(clamp(p, 0, 1));
  const opacity = clamp(p * 2.2, 0.35, 1);
  const minSy = 105;
  const maxSy = Math.max(minSy + 40, window.innerHeight - 130);
  for (let i = 0; i < coords.count; i += 1) {
    const el = elements[i];
    if (!el) continue;
    const sx = coords.startDocX + (i - (coords.count - 1) / 2) * 38;
    const sy = clamp(coords.startDocY + (i % 2 === 0 ? 4 : -6) - curScrollY, minSy, maxSy);
    el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${scale})`;
    el.style.opacity = String(opacity);
  }
}

function positionEscortingStone(opts: {
  readonly el: HTMLElement;
  readonly i: number;
  readonly coords: EscortCoords;
  readonly u: number;
}): number {
  const { el, i, coords, u } = opts;
  const n = coords.count;
  const ti = clamp((u - i * 0.045) / Math.max(0.55, 1 - (n - 1) * 0.045), 0, 1);
  const ei = easeInOutCubic(ti);
  const offset = i - (n - 1) / 2;
  const minSy = 105;
  const maxSy = Math.max(minSy + 40, window.innerHeight - 130);
  const startSy = clamp(
    coords.startDocY + (i % 2 === 0 ? 4 : -6) - coords.startScrollY,
    minSy,
    maxSy,
  );
  const endSy = coords.endDocY - coords.endScrollY;
  const sx =
    lerp(coords.startDocX + offset * 38, coords.endDocX + offset * 16, ei) +
    offset * 14 * Math.sin(ti * Math.PI);
  const sy = lerp(startSy, endSy, ei) + Math.sin(Math.pow(ti, 1.15) * Math.PI) * 24;
  const fade = ti > 0.9 ? clamp(1 - (ti - 0.9) / 0.1, 0, 1) : 1;
  const scale = ti > 0.9 ? lerp(1, 0.68, (ti - 0.9) / 0.1) : 1;
  el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${scale})`;
  el.style.opacity = String(fade);
  return ti;
}

function advanceEscortFrame(
  params: StoneEscortParams,
  coords: EscortCoords,
  u: number,
  landed: boolean[],
): void {
  if (!coords.immediateScroll) {
    const sProg = easeInOutCubic(clamp(u / 0.84, 0, 1));
    window.scrollTo(0, lerp(coords.startScrollY, coords.endScrollY, sProg));
  }
  for (let i = 0; i < coords.count; i += 1) {
    const el = params.stoneElements[i];
    if (!el) continue;
    if (positionEscortingStone({ el, i, coords, u }) >= 0.9 && !landed[i]) {
      landed[i] = true;
      params.onStoneLand?.(i);
    }
  }
}

function stepEscortTick(
  params: StoneEscortParams,
  coords: EscortCoords,
  state: { readonly startMs: number; readonly landed: boolean[]; launched: boolean },
): boolean {
  const elapsed = Date.now() - state.startMs;
  if (elapsed < coords.emergeMs) {
    positionEmergingStones(params.stoneElements, coords, elapsed / coords.emergeMs, window.scrollY);
    return true;
  }
  if (!state.launched) {
    state.launched = true;
    params.onLaunch?.();
  }
  const u = clamp((elapsed - coords.emergeMs) / coords.escortMs, 0, 1);
  advanceEscortFrame(params, coords, u, state.landed);
  return u < 1;
}

export function runStoneEscortAnimation(params: StoneEscortParams): () => void {
  const coords = measureEscortCoords(params);
  if (!coords) {
    params.onLaunch?.();
    params.onComplete();
    return () => undefined;
  }
  if (coords.immediateScroll) window.scrollTo({ top: coords.endScrollY, behavior: 'instant' });
  positionEmergingStones(params.stoneElements, coords, 0.25, window.scrollY);
  const state = {
    startMs: Date.now(),
    landed: new Array<boolean>(coords.count).fill(false),
    launched: false,
  };
  let cancelled = false;
  let rafId = 0;
  const tick = () => {
    if (cancelled) return;
    if (stepEscortTick(params, coords, state)) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    window.scrollTo(0, coords.endScrollY);
    for (const el of params.stoneElements) if (el) el.style.opacity = '0';
    params.onComplete();
  };
  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}
