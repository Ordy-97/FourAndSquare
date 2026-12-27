import { getBoardAudio } from '../../board/index.js';

export interface AdAudioSnapshot {
  readonly wasMuted: boolean;
}

export function pauseAudioForAd(): AdAudioSnapshot {
  const audio = getBoardAudio();
  const wasMuted = Boolean(audio.isMuted?.());
  audio.suspendForBackground?.();
  audio.setMuted?.(true);
  return { wasMuted };
}

export function resumeAudioAfterAd(snapshot: AdAudioSnapshot): void {
  const audio = getBoardAudio();
  audio.setMuted?.(snapshot.wasMuted);
  if (!snapshot.wasMuted) {
    audio.resumeFromBackground?.();
  }
}
