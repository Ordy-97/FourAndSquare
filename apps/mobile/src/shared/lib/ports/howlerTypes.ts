import type { HowlOptions } from 'howler';
import type { AudioPlayOptions, AudioSoundKey } from './types.js';

export type AudioManifest = Record<AudioSoundKey, string>;

export interface HowlLike {
  state(): 'unloaded' | 'loading' | 'loaded';
  play(spriteOrId?: string | number): number | void;
  stop(id?: number): this | void;
  rate(rate?: number): number | this | void;
  volume(vol?: number, id?: number): number | this | void;
  on(event: string, fn: (...args: unknown[]) => void): this | void;
  once?(event: string, fn: (...args: unknown[]) => void): this | void;
  off?(event: string, fn?: (...args: unknown[]) => void): this | void;
  load?(): this | void;
}

export interface HowlerAdapterOptions {
  readonly createHowl?: (options: HowlOptions) => HowlLike;
  readonly autoUnlockOnGesture?: boolean;
}

export interface QueuedAudioPlay {
  readonly key: AudioSoundKey;
  readonly options?: AudioPlayOptions;
}
