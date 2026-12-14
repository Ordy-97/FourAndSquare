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
import {
  attachHowlEndListener,
  createManagedHowl,
  detachHowlEndListener,
  triggerManagedHowl,
  type EndListenerEntry,
} from './howlerSoundHelpers.js';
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

export class HowlerAudioAdapter implements AudioPort {
  private readonly manifest: Partial<AudioManifest>;
  private readonly createHowl: (options: HowlOptions) => HowlLike;
  private readonly sounds = new Map<AudioSoundKey, HowlLike>();
  private readonly states = new Map<AudioSoundKey, AudioSoundState>();
  private readonly playedHistory: PlayedSoundRecord[] = [];
  private readonly pendingPlays: QueuedAudioPlay[] = [];
  private readonly loadTimers = new Map<AudioSoundKey, ReturnType<typeof setTimeout>>();
  private readonly endListeners = new Map<AudioSoundKey, EndListenerEntry>();
  private isUnlocked = false;
  private isMutedState = false;

  constructor(manifest: Partial<AudioManifest> = {}, options?: HowlerAdapterOptions) {
    preventHowlerUnload();
    this.manifest = manifest;
    this.createHowl = options?.createHowl ?? ((opts) => new Howl(opts));
    for (const key of Object.keys(manifest) as AudioSoundKey[]) this.states.set(key, 'unloaded');
    for (const [k, src] of Object.entries(manifest))
      if (src) this.initSound(k as AudioSoundKey, src);
    if (options?.autoUnlockOnGesture ?? typeof document !== 'undefined') {
      setupGlobalGestureUnlock(() => {
        if (!this.isUnlocked) this.unlock();
      });
    }
  }

  private initSound(key: AudioSoundKey, src: string): void {
    const howl = createManagedHowl({
      key,
      src,
      createHowl: this.createHowl,
      setState: (k, s) => this.states.set(k, s),
      getState: (k) => this.states.get(k),
      timers: this.loadTimers,
    });
    if (howl) this.sounds.set(key, howl);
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

  play(key: AudioSoundKey, options?: AudioPlayOptions): void {
    this.playedHistory.push({ key, volume: options?.volume ?? 1, controller: options?.controller });
    syncHowlerState();
    detachHowlEndListener(this.endListeners, key);
    if (this.isMuted()) return;
    if (!this.isUnlocked) this.unlock();
    const sound = this.sounds.get(key);
    if (sound) {
      if (options?.onEnd && this.states.get(key) !== 'error') {
        attachHowlEndListener({ listeners: this.endListeners, key, sound, onEnd: options.onEnd });
      }
      triggerManagedHowl(sound, options);
    } else {
      this.pendingPlays.push({ key, options });
    }
  }

  stop(key?: AudioSoundKey): void {
    try {
      detachHowlEndListener(this.endListeners, key);
      if (key) {
        this.sounds.get(key)?.stop();
        for (let i = this.pendingPlays.length - 1; i >= 0; i -= 1) {
          if (this.pendingPlays[i]?.key === key) this.pendingPlays.splice(i, 1);
        }
        return;
      }
      this.pendingPlays.length = 0;
      for (const sound of this.sounds.values()) sound.stop();
    } catch {
      /* Audio stop best effort */
    }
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
