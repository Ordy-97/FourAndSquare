import type { PlayerId, Point, TacticalMoveType } from '@fourandsquare/game-core';
import type { AudioPort, HapticsPort } from '../../../shared/lib/ports/index.js';
import type { BoardAnimation } from '../animations/types.js';

export interface EffectsHandlerOptions {
  readonly haptics: HapticsPort;
  readonly audio: AudioPort;
  readonly triggerAnimation?: (anim: BoardAnimation) => void;
  readonly onReplayIndicator?: (player: PlayerId) => void;
  readonly onTacticalMove?: (type: TacticalMoveType, point: Point) => void;
  readonly soundEnabled: () => boolean;
  readonly hapticsEnabled: () => boolean;
}
