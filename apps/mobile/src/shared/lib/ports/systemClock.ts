import type { ClockPort } from './types.js';

export const systemClockPort: ClockPort = {
  now(): number {
    return Date.now();
  },
};
