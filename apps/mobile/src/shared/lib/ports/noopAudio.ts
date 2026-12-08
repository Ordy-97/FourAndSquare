import type { AudioPort, AudioSoundKey, AudioSoundState } from './types.js';

export const noopAudioPort: AudioPort = {
  play: () => {},
  stop: () => {},
  unlock: () => {},
  suspendForBackground: () => {},
  resumeFromBackground: () => {},
  getSoundState: () => 'loaded',
  getSoundStates: () => ({}) as Record<AudioSoundKey, AudioSoundState>,
  getPlayedSounds: () => [],
};
