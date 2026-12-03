import type { AudioSoundKey, HapticsStyle } from '../../../shared/lib/ports/index.js';
import type { GameSessionEvent, PlayerController } from '../session/types.js';

export interface SoundEffectSpec {
  readonly key: AudioSoundKey | ((event: GameSessionEvent) => AudioSoundKey | null);
  readonly volume: number;
  readonly getRate?: (event: GameSessionEvent) => number | undefined;
}

export interface EffectRule {
  readonly sound: SoundEffectSpec | null;
  readonly haptics: HapticsStyle | null;
  readonly animation: boolean;
  readonly replayIndicator?: boolean;
}

function resolveSquareSound(event: GameSessionEvent): AudioSoundKey {
  const sqEvent = event as Extract<GameSessionEvent, { type: 'squareFormed' }>;
  return sqEvent.comboCount > 1 ? 'combo' : 'square';
}

function resolveSquareRate(event: GameSessionEvent): number | undefined {
  const sqEvent = event as Extract<GameSessionEvent, { type: 'squareFormed' }>;
  return sqEvent.comboCount > 1 ? Math.min(2.0, 1.0 + (sqEvent.comboCount - 1) * 0.15) : undefined;
}

function resolveGameOverSound(event: GameSessionEvent): AudioSoundKey | null {
  const goEvent = event as Extract<GameSessionEvent, { type: 'gameOver' }>;
  if (goEvent.winner === 'player1') return 'win';
  if (goEvent.winner === 'player2') {
    return goEvent.controller === 'ai' ? 'lose' : 'win';
  }
  return null;
}

export const EFFECTS_POLICY: Record<
  GameSessionEvent['type'],
  Record<PlayerController, EffectRule>
> = {
  stonePlaced: {
    human: {
      sound: { key: 'place', volume: 1.0 },
      haptics: 'light',
      animation: true,
    },
    ai: {
      sound: null,
      haptics: null,
      animation: true,
    },
  },
  squareFormed: {
    human: {
      sound: {
        key: resolveSquareSound,
        volume: 1.0,
        getRate: resolveSquareRate,
      },
      haptics: 'medium',
      animation: true,
    },
    ai: {
      sound: null,
      haptics: null,
      animation: false,
    },
  },
  bonusTurn: {
    human: {
      sound: null,
      haptics: null,
      animation: false,
      replayIndicator: true,
    },
    ai: {
      sound: null,
      haptics: null,
      animation: false,
      replayIndicator: false,
    },
  },
  tacticalMove: {
    human: {
      sound: null,
      haptics: null,
      animation: true,
    },
    ai: {
      sound: null,
      haptics: null,
      animation: false,
    },
  },
  gameOver: {
    human: {
      sound: {
        key: resolveGameOverSound,
        volume: 1.0,
      },
      haptics: 'heavy',
      animation: false,
    },
    ai: {
      sound: {
        key: resolveGameOverSound,
        volume: 1.0,
      },
      haptics: 'heavy',
      animation: false,
    },
  },
};
