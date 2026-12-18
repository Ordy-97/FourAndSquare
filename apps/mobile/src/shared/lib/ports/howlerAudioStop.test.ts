import { describe, expect, it, vi } from 'vitest';
import type { HowlOptions } from 'howler';
import { HowlerAudioAdapter, type HowlLike } from './howlerAudio.js';

class MockHowl implements HowlLike {
  public playCalls = 0;
  public stopCalls = 0;
  private readonly listeners = new Map<string, Array<(...args: unknown[]) => void>>();
  state(): 'loaded' {
    return 'loaded';
  }
  play(): number {
    this.playCalls++;
    return 1;
  }
  stop(): void {
    this.stopCalls++;
  }
  rate(): number {
    return 1;
  }
  volume(): number {
    return 1;
  }
  on(event: string, fn: (...args: unknown[]) => void): this {
    const arr = this.listeners.get(event) ?? [];
    arr.push(fn);
    this.listeners.set(event, arr);
    return this;
  }
  once(event: string, fn: (...args: unknown[]) => void): this {
    const wrap = (...args: unknown[]) => {
      this.off(event, wrap);
      fn(...args);
    };
    return this.on(event, wrap);
  }
  off(event: string, fn?: (...args: unknown[]) => void): this {
    if (!fn) {
      this.listeners.delete(event);
      return this;
    }
    this.listeners.set(
      event,
      (this.listeners.get(event) ?? []).filter((x) => x !== fn),
    );
    return this;
  }
  emit(event: string): void {
    for (const fn of [...(this.listeners.get(event) ?? [])]) fn();
  }
}

function getSrc(opts: HowlOptions): string {
  const src = opts.src;
  return Array.isArray(src) ? (src[0] ?? '') : (src ?? '');
}

describe('HowlerAudioAdapter stop, pending purge, and onEnd callback', () => {
  it('stops active sounds by key or globally and purges pending plays', () => {
    const howls: Record<string, MockHowl> = {};
    const adapter = new HowlerAudioAdapter(
      { place: 'place.mp3', square: 'square.mp3' },
      {
        autoUnlockOnGesture: false,
        createHowl: (opts) => {
          const h = new MockHowl();
          howls[getSrc(opts).includes('place') ? 'place' : 'square'] = h;
          return h;
        },
      },
    );
    adapter.play('place');
    adapter.play('square');
    adapter.stop('place');
    expect(howls.place?.stopCalls).toBe(1);
    expect(howls.square?.stopCalls).toBe(0);
    const warnSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    adapter.play('tap');
    adapter.stop();
    adapter.unlock();
    expect(howls.square?.stopCalls).toBe(1);
    warnSpy.mockRestore();
  });

  it('invokes onEnd when playback finishes and cancels onEnd when stopped early', () => {
    const howls: Record<string, MockHowl> = {};
    const adapter = new HowlerAudioAdapter(
      { victoryModal: 'victory.mp3' },
      {
        autoUnlockOnGesture: false,
        createHowl: (opts) => {
          const h = new MockHowl();
          howls[getSrc(opts)] = h;
          return h;
        },
      },
    );
    const onEnd = vi.fn();
    adapter.play('victoryModal', { onEnd });
    howls['victory.mp3']?.emit('end');
    expect(onEnd).toHaveBeenCalledTimes(1);

    const cancelled = vi.fn();
    adapter.play('victoryModal', { onEnd: cancelled });
    adapter.stop('victoryModal');
    howls['victory.mp3']?.emit('end');
    expect(cancelled).not.toHaveBeenCalled();
  });
});
