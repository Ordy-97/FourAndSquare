import { Howl, Howler, type HowlOptions } from 'howler';
import {
  isHowlerMutedGlobally,
  preventHowlerUnload,
  resumeHowlerAudioContext,
  setupGlobalGestureUnlock,
  suspendHowlerAudioContext,
  syncHowlerState,
  unlockWebAudioHardware,
} from './howlerContextSync.js';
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

export class HowlerAudioAdapter implements AudioPort {
  private readonly manifest: Partial<AudioManifest>;
  private readonly createHowl: (options: HowlOptions) => HowlLike;
  private readonly sounds = new Map<AudioSoundKey, HowlLike>();
  private readonly states = new Map<AudioSoundKey, AudioSoundState>();
  private readonly playedHistory: PlayedSoundRecord[] = [];
  private readonly pendingPlays: QueuedAudioPlay[] = [];
  private readonly loadTimers = new Map<AudioSoundKey, ReturnType<typeof setTimeout>>();
  private isUnlocked = false;
  private isMutedState = false;

  constructor(manifest: Partial<AudioManifest> = {}, options?: HowlerAdapterOptions) {
    preventHowlerUnload();
    this.manifest = manifest;
    this.createHowl = options?.createHowl ?? ((opts) => new Howl(opts));
    for (const key of Object.keys(manifest) as AudioSoundKey[]) this.states.set(key, 'unloaded');
    this.preloadManifest();
    const autoUnlock = options?.autoUnlockOnGesture ?? typeof document !== 'undefined';
    if (autoUnlock) {
      setupGlobalGestureUnlock(() => {
        if (!this.isUnlocked) this.unlock();
      });
    }
  }

  private preloadManifest(): void {
    for (const [k, src] of Object.entries(this.manifest)) {
      if (src) this.loadSound(k as AudioSoundKey, src);
    }
  }

  unlock(): void {
    unlockWebAudioHardware();
    this.isUnlocked = true;
    const queued = [...this.pendingPlays];
    this.pendingPlays.length = 0;
    for (const item of queued) this.play(item.key, item.options);
  }

  suspendForBackground(): void {
    this.stop();
    suspendHowlerAudioContext();
  }

  resumeFromBackground(): void {
    if (!this.isMuted()) resumeHowlerAudioContext();
  }

  setMuted(muted: boolean): void {
    this.isMutedState = muted;
    if (typeof Howler !== 'undefined') Howler.mute(muted);
  }

  isMuted(): boolean {
    return this.isMutedState || isHowlerMutedGlobally();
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

  private triggerSound(sound: HowlLike, options?: AudioPlayOptions): void {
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

  play(key: AudioSoundKey, options?: AudioPlayOptions): void {
    this.playedHistory.push({ key, volume: options?.volume ?? 1, controller: options?.controller });
    syncHowlerState();
    if (this.isMuted()) return;
    if (!this.isUnlocked) this.unlock();
    const sound = this.sounds.get(key);
    if (sound) this.triggerSound(sound, options);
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
    const res = {} as Record<AudioSoundKey, AudioSoundState>;
    for (const k of Object.keys(this.manifest) as AudioSoundKey[]) res[k] = this.getSoundState(k);
    return res;
  }
  getPlayedSounds(): readonly PlayedSoundRecord[] {
    return this.playedHistory;
  }
  clearPlayedSounds(): void {
    this.playedHistory.length = 0;
  }
}
