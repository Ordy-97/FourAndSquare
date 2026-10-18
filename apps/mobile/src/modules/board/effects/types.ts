import type { AudioPort, HapticsPort } from '../../../shared/lib/ports/index.js';
import type { BoardAnimation } from '../animations/types.js';

export interface EffectsHandlerOptions {
  readonly haptics: HapticsPort;
  readonly audio: AudioPort;
  readonly triggerAnimation?: (anim: BoardAnimation) => void;
  readonly triggerBanner?: () => void;
  readonly soundEnabled: () => boolean;
  readonly hapticsEnabled: () => boolean;
}
