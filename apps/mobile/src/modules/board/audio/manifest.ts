import buildSkipUrl from '../../../assets/audio/build-skip.mp3';
import comboUrl from '../../../assets/audio/combo.mp3';
import dialogOpenUrl from '../../../assets/audio/dialog-open.mp3';
import discoveryRevealUrl from '../../../assets/audio/discovery-reveal.mp3';
import levelClickUrl from '../../../assets/audio/level-click.mp3';
import loseUrl from '../../../assets/audio/lose.mp3';
import objectiveCompleteUrl from '../../../assets/audio/objective-complete.mp3';
import placeUrl from '../../../assets/audio/place.mp3';
import sanctuaryCompleteUrl from '../../../assets/audio/sanctuary-complete.mp3';
import squareUrl from '../../../assets/audio/square.mp3';
import starUrl from '../../../assets/audio/star.mp3';
import stoneFlyUrl from '../../../assets/audio/stone-fly.mp3';
import stoneLandUrl from '../../../assets/audio/stone-land.mp3';
import tapUrl from '../../../assets/audio/tap.mp3';
import tierRewardUrl from '../../../assets/audio/tier-reward.mp3';
import tierRiseUrl from '../../../assets/audio/tier-rise.mp3';
import victoryModalUrl from '../../../assets/audio/victory-modal.mp3';
import type { AudioSoundKey } from '../../../shared/lib/ports/index.js';

export const AUDIO_MANIFEST: Record<AudioSoundKey, string> = {
  place: placeUrl,
  square: squareUrl,
  combo: comboUrl,
  win: objectiveCompleteUrl,
  lose: loseUrl,
  tap: tapUrl,
  levelClick: levelClickUrl,
  dialogOpen: dialogOpenUrl,
  victoryModal: victoryModalUrl,
  star: starUrl,
  stoneFly: stoneFlyUrl,
  stoneLand: stoneLandUrl,
  tierRise: tierRiseUrl,
  tierReward: tierRewardUrl,
  sanctuaryComplete: sanctuaryCompleteUrl,
  buildSkip: buildSkipUrl,
  discoveryReveal: discoveryRevealUrl,
};
