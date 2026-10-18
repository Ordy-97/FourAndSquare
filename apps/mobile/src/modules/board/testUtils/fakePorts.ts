import type { ClockPort, RandomPort, SchedulerPort } from '../../../shared/lib/ports/index.js';

interface ScheduledTask {
  readonly callback: () => void;
  readonly triggerTime: number;
}

export class FakeScheduler implements SchedulerPort {
  private nextId = 1;
  private readonly tasks = new Map<number, ScheduledTask>();
  currentTime = 0;

  setTimeout(callback: () => void, delayMs: number): number {
    const id = this.nextId;
    this.nextId += 1;
    this.tasks.set(id, { callback, triggerTime: this.currentTime + delayMs });
    return id;
  }

  clearTimeout(handle: number): void {
    this.tasks.delete(handle);
  }

  advanceTime(ms: number): void {
    this.currentTime += ms;
    const due = Array.from(this.tasks.entries())
      .filter(([_, t]) => t.triggerTime <= this.currentTime)
      .sort((a, b) => a[1].triggerTime - b[1].triggerTime);

    for (const [id, t] of due) {
      if (this.tasks.has(id)) {
        this.tasks.delete(id);
        t.callback();
      }
    }
  }

  get pendingCount(): number {
    return this.tasks.size;
  }
}

export class FakeClock implements ClockPort {
  currentTime = 10000;

  now(): number {
    return this.currentTime;
  }

  advance(ms: number): void {
    this.currentTime += ms;
  }
}

export class FakeRandom implements RandomPort {
  constructor(private value: number = 0.5) {}

  next(): number {
    return this.value;
  }

  setValue(val: number): void {
    this.value = val;
  }
}
