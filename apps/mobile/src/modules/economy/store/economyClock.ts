import type { ClockPort } from '@fourandsquare/game-core';

let activeClock: ClockPort = {
  now(): number {
    return Date.now();
  },
};

export function getEconomyClock(): ClockPort {
  return activeClock;
}

export function setEconomyClock(clock: ClockPort): void {
  activeClock = clock;
}
