import { HowlerAudioAdapter, type AudioPort } from '../../../shared/lib/ports/index.js';
import { AUDIO_MANIFEST } from './manifest.js';

let boardAudioInstance: AudioPort | null = null;

export function getBoardAudio(): AudioPort {
  if (!boardAudioInstance) {
    boardAudioInstance = new HowlerAudioAdapter(AUDIO_MANIFEST);
  }
  return boardAudioInstance;
}
