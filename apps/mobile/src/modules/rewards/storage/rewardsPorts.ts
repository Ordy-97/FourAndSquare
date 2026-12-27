import {
  cryptoRandomPort,
  systemClockPort,
  type ClockPort,
  type RandomPort,
} from '../../../shared/lib/ports/index.js';

let activeClock: ClockPort = systemClockPort;
let activeRandom: RandomPort = cryptoRandomPort;

export function setRewardsClock(clock: ClockPort): void {
  activeClock = clock;
}

export function getRewardsClock(): ClockPort {
  return activeClock;
}

export function setRewardsRandom(random: RandomPort): void {
  activeRandom = random;
}

export function getRewardsRandom(): RandomPort {
  return activeRandom;
}

export function resetRewardsPorts(): void {
  activeClock = systemClockPort;
  activeRandom = cryptoRandomPort;
}
