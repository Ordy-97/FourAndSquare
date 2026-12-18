import type { ClockPort, RandomPort } from '@fourandsquare/game-core';

export type { ClockPort, RandomPort };

export interface SchedulerPort {
  setTimeout(callback: () => void, delayMs: number): number;
  clearTimeout(handle: number): void;
}

export type HapticsStyle = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

export interface HapticsOptions {
  readonly controller?: 'human' | 'ai';
}

export interface HapticsRecord {
  readonly type: 'impact' | 'vibrate';
  readonly style?: HapticsStyle;
  readonly durationMs?: number;
  readonly controller?: 'human' | 'ai';
}

export interface HapticsPort {
  impact(style?: HapticsStyle, options?: HapticsOptions): Promise<void>;
  vibrate(durationMs?: number, options?: HapticsOptions): Promise<void>;
  setEnabled?(enabled: boolean): void;
  isEnabled?(): boolean;
  getVibrations?(): readonly HapticsRecord[];
  clearVibrations?(): void;
}

export type AudioSoundKey =
  | 'place'
  | 'square'
  | 'combo'
  | 'win'
  | 'lose'
  | 'tap'
  | 'levelClick'
  | 'dialogOpen'
  | 'victoryModal'
  | 'star'
  | 'stoneFly'
  | 'stoneLand'
  | 'tierRise'
  | 'tierReward'
  | 'sanctuaryComplete'
  | 'buildSkip'
  | 'discoveryReveal';

export type AudioSoundState = 'unloaded' | 'loading' | 'loaded' | 'error';

export interface AudioPlayOptions {
  readonly rate?: number;
  readonly volume?: number;
  readonly controller?: 'human' | 'ai';
  readonly onEnd?: () => void;
}

export interface PlayedSoundRecord {
  readonly key: AudioSoundKey;
  readonly volume: number;
  readonly controller?: 'human' | 'ai';
}

export interface AudioPort {
  play(key: AudioSoundKey, options?: AudioPlayOptions): void;
  stop?(key?: AudioSoundKey): void;
  unlock?(): void;
  suspendForBackground?(): void;
  resumeFromBackground?(): void;
  setMuted?(muted: boolean): void;
  isMuted?(): boolean;
  getSoundState?(key: AudioSoundKey): AudioSoundState;
  getSoundStates?(): Record<AudioSoundKey, AudioSoundState>;
  getPlayedSounds?(): readonly PlayedSoundRecord[];
  clearPlayedSounds?(): void;
}
