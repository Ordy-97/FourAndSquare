import { Howl, Howler, type HowlOptions } from 'howler';
import type {
  AudioManifest,
  HowlLike,
  HowlerAdapterOptions,
  QueuedAudioPlay,
} from './howlerTypes.js';
import type {
  AudioPlayOptions,
  AudioPort,
  AudioSoundKey,
  AudioSoundState,
  PlayedSoundRecord,
} from './types.js';

export * from './howlerTypes.js';
export { noopAudioPort } from './noopAudio.js';

const LOAD_TIMEOUT_MS = 3000;
const GESTURE_EVENTS = ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'];

export class HowlerAudioAdapter implements AudioPort {
  private readonly manifest: Partial<AudioManifest>;
  private readonly createHowl: (options: HowlOptions) => HowlLike;
  private readonly sounds = new Map<AudioSoundKey, HowlLike>();
  private readonly states = new Map<AudioSoundKey, AudioSoundState>();
  private readonly playedHistory: PlayedSoundRecord[] = [];
  private readonly pendingPlays: QueuedAudioPlay[] = [];
  private readonly loadTimers = new Map<AudioSoundKey, ReturnType<typeof setTimeout>>();
  private isUnlocked = false;
  private removeListeners: (() => void) | null = null;

  constructor(manifest: Partial<AudioManifest> = {}, options?: HowlerAdapterOptions) {
    this.manifest = manifest;
    this.createHowl = options?.createHowl ?? ((opts) => new Howl(opts));
    for (const key of Object.keys(manifest) as AudioSoundKey[]) this.states.set(key, 'unloaded');
    this.preloadManifest();
    this.setupGestureListeners(options?.autoUnlockOnGesture);
  }

  private preloadManifest(): void {
    for (const [k, src] of Object.entries(this.manifest)) {
      if (src) this.loadSound(k as AudioSoundKey, src);
    }
  }

  private setupGestureListeners(autoUnlockOpt?: boolean): void {
    const autoUnlock = autoUnlockOpt ?? typeof document !== 'undefined';
    if (!autoUnlock || typeof document === 'undefined') return;
    const handle = () => this.unlock();
    for (const ev of GESTURE_EVENTS)
      document.addEventListener(ev, handle, { capture: true, passive: true });
    this.removeListeners = () => {
      for (const ev of GESTURE_EVENTS) document.removeEventListener(ev, handle, true);
    };
  }

  private resumeAudioContext(): void {
    try {
      if (typeof Howler !== 'undefined' && Howler.ctx?.state === 'suspended') {
        void Howler.ctx.resume();
      }
    } catch (err) {
      console.error('[AudioPort] Error resuming AudioContext:', err);
    }
  }

  unlock(): void {
    this.resumeAudioContext();
    if (this.isUnlocked) return;
    this.isUnlocked = true;
    this.removeListeners?.();
    this.removeListeners = null;
    const queued = [...this.pendingPlays];
    this.pendingPlays.length = 0;
    for (const item of queued) this.play(item.key, item.options);
  }

  private loadSound(key: AudioSoundKey, src: string): void {
    this.states.set(key, 'loading');
    try {
      const howl = this.createHowl({
        src: [src],
        preload: true,
        onload: () => {
          this.clearTimer(key);
          this.states.set(key, 'loaded');
        },
        onloaderror: (_id, err) => {
          this.clearTimer(key);
          this.states.set(key, 'error');
          console.error(`[AudioPort] Load error for "${key}":`, err);
        },
      });
      this.sounds.set(key, howl);
      const timer = setTimeout(() => {
        if (this.states.get(key) === 'loading') {
          this.states.set(key, 'error');
          console.error(`[AudioPort] Loading timeout for "${key}" (${src})`);
        }
      }, LOAD_TIMEOUT_MS);
      this.loadTimers.set(key, timer);
    } catch (err) {
      this.states.set(key, 'error');
      console.error(`[AudioPort] Failed creating sound "${key}":`, err);
    }
  }

  private clearTimer(key: AudioSoundKey): void {
    const t = this.loadTimers.get(key);
    if (t) {
      clearTimeout(t);
      this.loadTimers.delete(key);
    }
  }

  private triggerSound(sound: HowlLike, key: AudioSoundKey, options?: AudioPlayOptions): void {
    try {
      if (options?.rate !== undefined) sound.rate(options.rate);
      if (options?.volume !== undefined) sound.volume(options.volume);
      sound.play();
    } catch (err) {
      console.error(`[AudioPort] Failed playing "${key}":`, err);
    }
  }

  play(key: AudioSoundKey, options?: AudioPlayOptions): void {
    this.playedHistory.push({ key, volume: options?.volume ?? 1, controller: options?.controller });
    if (!this.isUnlocked) this.unlock();
    const sound = this.sounds.get(key);
    if (sound) this.triggerSound(sound, key, options);
    else this.pendingPlays.push({ key, options });
  }

  stop(key?: AudioSoundKey): void {
    if (key) this.sounds.get(key)?.stop();
    else for (const sound of this.sounds.values()) sound.stop();
  }

  getSoundState(key: AudioSoundKey): AudioSoundState {
    return this.states.get(key) ?? 'unloaded';
  }

  getSoundStates(): Record<AudioSoundKey, AudioSoundState> {
    const keys = Object.keys(this.manifest) as AudioSoundKey[];
    return Object.fromEntries(keys.map((k) => [k, this.states.get(k) ?? 'unloaded'])) as Record<
      AudioSoundKey,
      AudioSoundState
    >;
  }

  getPlayedSounds(): readonly PlayedSoundRecord[] {
    return this.playedHistory;
  }

  clearPlayedSounds(): void {
    this.playedHistory.length = 0;
  }
}
