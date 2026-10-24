import comboUrl from '../../../assets/audio/combo.mp3';
import dialogOpenUrl from '../../../assets/audio/dialog-open.mp3';
import levelClickUrl from '../../../assets/audio/level-click.mp3';
import loseUrl from '../../../assets/audio/lose.mp3';
import placeUrl from '../../../assets/audio/place.mp3';
import squareUrl from '../../../assets/audio/square.mp3';
import starUrl from '../../../assets/audio/star.mp3';
import tapUrl from '../../../assets/audio/tap.mp3';
import victoryModalUrl from '../../../assets/audio/victory-modal.mp3';
import type { AudioSoundKey } from '../../../shared/lib/ports/index.js';

export const AUDIO_MANIFEST: Record<AudioSoundKey, string> = {
  place: placeUrl,
  square: squareUrl,
  combo: comboUrl,
  win: victoryModalUrl,
  lose: loseUrl,
  tap: tapUrl,
  levelClick: levelClickUrl,
  dialogOpen: dialogOpenUrl,
  victoryModal: victoryModalUrl,
  star: starUrl,
};
