import { describe, expect, it, vi } from 'vitest';
import type { HowlOptions } from 'howler';
import { HowlerAudioAdapter, type HowlLike } from './howlerAudio.js';
import type { AudioManifest } from './howlerTypes.js';

class MockHowl implements HowlLike {
  private currentState: 'unloaded' | 'loading' | 'loaded' = 'loading';
  private readonly listeners = new Map<string, Array<(...args: unknown[]) => void>>();
  public playCalls = 0;
  public currentVolume = 1;
  public currentRate = 1;

  constructor(options: HowlOptions) {
    if (typeof options.onload === 'function') {
      this.on('load', options.onload as (...args: unknown[]) => void);
    }
    if (typeof options.onloaderror === 'function') {
      this.on('loaderror', options.onloaderror as (...args: unknown[]) => void);
    }
  }

  state(): 'unloaded' | 'loading' | 'loaded' {
    return this.currentState;
  }

  play(): number {
    this.playCalls++;
    return 1;
  }

  stop(): void {}

  rate(r?: number): number {
    if (r !== undefined) this.currentRate = r;
    return this.currentRate;
  }

  volume(vol?: number): number {
    if (vol !== undefined) this.currentVolume = vol;
    return this.currentVolume;
  }

  on(event: string, fn: (...args: unknown[]) => void): this {
    const list = this.listeners.get(event) ?? [];
    list.push(fn);
    this.listeners.set(event, list);
    return this;
  }

  trigger(event: string, ...args: unknown[]): void {
    if (event === 'load') this.currentState = 'loaded';
    for (const fn of this.listeners.get(event) ?? []) fn(...args);
  }
}

function getSrc(opts: HowlOptions): string {
  const src = opts.src;
  return Array.isArray(src) ? (src[0] ?? '') : (src ?? '');
}

const TEST_MANIFEST: Partial<AudioManifest> = {
  place: 'assets/place.mp3',
  square: 'assets/square.mp3',
  combo: '',
};

describe('HowlerAudioAdapter Unit Tests', () => {
  it('calls unlock only once and preloads manifest', () => {
    const created: MockHowl[] = [];
    const adapter = new HowlerAudioAdapter(TEST_MANIFEST, {
      autoUnlockOnGesture: false,
      createHowl: (opts) => {
        const howl = new MockHowl(opts);
        created.push(howl);
        return howl;
      },
    });

    expect(created).toHaveLength(0);
    adapter.unlock();
    expect(created).toHaveLength(2);
    adapter.unlock();
    expect(created).toHaveLength(2);
  });

  it('queues play calls before unlock and executes them on unlock', () => {
    let placeHowl: MockHowl | null = null;
    const adapter = new HowlerAudioAdapter(TEST_MANIFEST, {
      autoUnlockOnGesture: false,
      createHowl: (opts) => {
        const howl = new MockHowl(opts);
        if (getSrc(opts).includes('place')) placeHowl = howl;
        return howl;
      },
    });

    adapter.play('place', { volume: 0.75, rate: 1.2 });
    expect(adapter.getPlayedSounds()).toEqual([{ key: 'place', volume: 0.75 }]);
    expect(placeHowl).toBeNull();

    adapter.unlock();
    const target = placeHowl as MockHowl | null;
    expect(target?.playCalls).toBe(1);
    expect(target?.currentVolume).toBe(0.75);
    expect(target?.currentRate).toBe(1.2);
  });

  it('logs loaderror and updates sound state to error', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let placeHowl: MockHowl | null = null;
    const adapter = new HowlerAudioAdapter(
      { place: 'assets/place.mp3' },
      {
        autoUnlockOnGesture: false,
        createHowl: (opts) => {
          const howl = new MockHowl(opts);
          placeHowl = howl;
          return howl;
        },
      },
    );

    adapter.unlock();
    expect(adapter.getSoundState('place')).toBe('loading');

    const target = placeHowl as MockHowl | null;
    target?.trigger('loaderror', 1, 'File not found (404)');
    expect(consoleSpy).toHaveBeenCalledWith(
      '[AudioPort] Load error for "place":',
      'File not found (404)',
    );
    expect(adapter.getSoundState('place')).toBe('error');
    consoleSpy.mockRestore();
  });

  it('ignores missing or crashing files without breaking the application', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const adapter = new HowlerAudioAdapter(
      { place: 'throw.mp3', square: 'ok.mp3' },
      {
        autoUnlockOnGesture: false,
        createHowl: (opts) => {
          if (getSrc(opts).includes('throw')) throw new Error('Corrupted audio');
          return new MockHowl(opts);
        },
      },
    );

    expect(() => adapter.unlock()).not.toThrow();
    expect(adapter.getSoundState('place')).toBe('error');
    expect(adapter.getSoundState('square')).toBe('loading');
    consoleSpy.mockRestore();
  });
});
