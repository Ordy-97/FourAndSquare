import type { ClockPort } from '../../../shared/lib/ports/index.js';
import { systemClockPort } from '../../../shared/lib/ports/index.js';

let activeClock: ClockPort = systemClockPort;

export function getEconomyClock(): ClockPort {
  return activeClock;
}

export function setEconomyClock(clock: ClockPort): void {
  activeClock = clock;
}
