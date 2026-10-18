import type { SchedulerPort } from './types.js';

export const systemSchedulerPort: SchedulerPort = {
  setTimeout(callback: () => void, delayMs: number): number {
    return globalThis.setTimeout(callback, delayMs) as unknown as number;
  },
  clearTimeout(handle: number): void {
    globalThis.clearTimeout(handle as unknown as ReturnType<typeof setTimeout>);
  },
};
