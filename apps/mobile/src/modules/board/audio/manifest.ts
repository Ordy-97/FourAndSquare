import comboUrl from '../../../assets/audio/combo.mp3';
import loseUrl from '../../../assets/audio/lose.mp3';
import placeUrl from '../../../assets/audio/place.mp3';
import squareUrl from '../../../assets/audio/square.mp3';
import tapUrl from '../../../assets/audio/tap.mp3';
import winUrl from '../../../assets/audio/win.mp3';
import type { AudioSoundKey } from '../../../shared/lib/ports/index.js';

export const AUDIO_MANIFEST: Record<AudioSoundKey, string> = {
  place: placeUrl,
  square: squareUrl,
  combo: comboUrl,
  win: winUrl,
  lose: loseUrl,
  tap: tapUrl,
};
