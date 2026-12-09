import type { ClockPort } from '@fourandsquare/game-core';

const defaultClock: ClockPort = {
  now: () => {
    if (typeof window !== 'undefined') {
      const override = (window as { readonly __FAS_DAILY_NOW__?: number }).__FAS_DAILY_NOW__;
      if (typeof override === 'number' && Number.isFinite(override)) {
        return override;
      }
    }
    return Date.now();
  },
};

let activeClock: ClockPort = defaultClock;

export function setDailyClock(clock: ClockPort): void {
  activeClock = clock;
}

export function resetDailyClock(): void {
  activeClock = defaultClock;
}

export function getDailyClock(): ClockPort {
  return activeClock;
}
