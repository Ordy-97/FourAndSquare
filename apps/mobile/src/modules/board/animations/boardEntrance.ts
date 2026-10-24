import type { RandomPort } from '@fourandsquare/game-core';

export type BoardEntranceAnimation = 'zoom' | 'bounce' | 'swirl' | 'pop' | 'slideUp' | 'flip';

export const BOARD_ENTRANCE_ANIMATIONS: readonly BoardEntranceAnimation[] = [
  'zoom',
  'bounce',
  'swirl',
  'pop',
  'slideUp',
  'flip',
] as const;

export const defaultRandomPort: RandomPort = {
  next: () => Math.random(),
};

export function pickEntrance(
  _levelId: string,
  previous: BoardEntranceAnimation | null,
  random: RandomPort = defaultRandomPort,
): BoardEntranceAnimation {
  const candidates = previous
    ? BOARD_ENTRANCE_ANIMATIONS.filter((anim) => anim !== previous)
    : BOARD_ENTRANCE_ANIMATIONS;
  const raw = random.next();
  const index = Math.floor(raw * candidates.length);
  const clampedIndex = Math.max(0, Math.min(index, candidates.length - 1));
  return candidates[clampedIndex] ?? 'zoom';
}

export function selectRandomEntrance(randomValue = Math.random()): BoardEntranceAnimation {
  return pickEntrance('', null, { next: () => randomValue });
}
