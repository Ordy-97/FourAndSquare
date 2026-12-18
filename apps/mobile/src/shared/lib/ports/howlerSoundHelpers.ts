import type { HowlOptions } from 'howler';
import { unlockWebAudioHardware } from './howlerContextSync.js';
import type { HowlLike } from './howlerTypes.js';
import type { AudioPlayOptions, AudioSoundKey, AudioSoundState } from './types.js';

const LOAD_TIMEOUT_MS = 3000;

export interface ManagedHowlOpts {
  readonly key: AudioSoundKey;
  readonly src: string;
  readonly createHowl: (options: HowlOptions) => HowlLike;
  readonly setState: (key: AudioSoundKey, state: AudioSoundState) => void;
  readonly getState: (key: AudioSoundKey) => AudioSoundState | undefined;
  readonly timers: Map<AudioSoundKey, ReturnType<typeof setTimeout>>;
}

export interface EndListenerEntry {
  readonly sound: HowlLike;
  readonly fn: () => void;
  readonly cancel: () => void;
}

function clearHowlTimer(
  timers: Map<AudioSoundKey, ReturnType<typeof setTimeout>>,
  key: AudioSoundKey,
): void {
  const t = timers.get(key);
  if (t) {
    clearTimeout(t);
    timers.delete(key);
  }
}

export function detachHowlEndListener(
  listeners: Map<AudioSoundKey, EndListenerEntry>,
  key?: AudioSoundKey,
): void {
  if (key) {
    const entry = listeners.get(key);
    if (!entry) return;
    listeners.delete(key);
    entry.cancel();
    entry.sound.off?.('end', entry.fn);
    entry.sound.off?.('playerror', entry.fn);
    return;
  }
  for (const k of [...listeners.keys()]) detachHowlEndListener(listeners, k);
}

export function attachHowlEndListener(opts: {
  readonly listeners: Map<AudioSoundKey, EndListenerEntry>;
  readonly key: AudioSoundKey;
  readonly sound: HowlLike;
  readonly onEnd?: () => void;
}): void {
  detachHowlEndListener(opts.listeners, opts.key);
  if (!opts.onEnd) return;
  let active = true;
  const cb = opts.onEnd;
  const fn = () => {
    if (!active) return;
    active = false;
    opts.listeners.delete(opts.key);
    opts.sound.off?.('end', fn);
    opts.sound.off?.('playerror', fn);
    cb();
  };
  opts.listeners.set(opts.key, {
    sound: opts.sound,
    fn,
    cancel: () => {
      active = false;
    },
  });
  opts.sound.on('end', fn);
  opts.sound.on('playerror', fn);
}

export function createManagedHowl(opts: ManagedHowlOpts): HowlLike | null {
  const { key, src, createHowl, setState, getState, timers } = opts;
  setState(key, 'loading');
  try {
    const howl = createHowl({
      src: [src],
      preload: true,
      onload: () => {
        clearHowlTimer(timers, key);
        setState(key, 'loaded');
      },
      onloaderror: (_id, err) => {
        clearHowlTimer(timers, key);
        setState(key, 'error');
        console.error(`[AudioPort] Load error for "${key}":`, err);
      },
    });
    const timer = setTimeout(() => {
      if (getState(key) === 'loading') {
        setState(key, 'error');
        console.error(`[AudioPort] Loading timeout for "${key}" (${src})`);
      }
    }, LOAD_TIMEOUT_MS);
    timers.set(key, timer);
    return howl;
  } catch (err) {
    setState(key, 'error');
    console.error(`[AudioPort] Failed creating sound "${key}":`, err);
    return null;
  }
}

export function triggerManagedHowl(sound: HowlLike, options?: AudioPlayOptions): void {
  try {
    unlockWebAudioHardware();
    if (sound.state?.() === 'unloaded') sound.load?.();
    if (options?.rate !== undefined) sound.rate(options.rate);
    if (options?.volume !== undefined) sound.volume(options.volume);
    sound.play();
  } catch {
    // Audio playback best effort
  }
}
