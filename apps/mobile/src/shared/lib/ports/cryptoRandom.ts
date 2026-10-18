import type { RandomPort } from './types.js';

export const cryptoRandomPort: RandomPort = {
  next(): number {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    const value = buffer[0] ?? 0;
    return value / 0x100000000;
  },
};
