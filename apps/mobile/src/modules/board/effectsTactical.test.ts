import { describe, expect, it, vi } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import type { AudioPort, HapticsPort } from '../../shared/lib/ports/index.js';
import type { BoardAnimation } from './animations/types.js';
import { createEffectsHandler } from './effects/index.js';

describe('Board Tactical Move Effects', () => {
  it('handles tacticalMove: human triggers tactical_label without audio or haptics; AI triggers nothing', () => {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const animations: BoardAnimation[] = [];
    const onTacticalMove = vi.fn();
    const handler = createEffectsHandler({
      audio,
      haptics,
      triggerAnimation: (a) => animations.push(a),
      onTacticalMove,
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });

    handler({
      type: 'tacticalMove',
      player: 'player1',
      controller: 'human',
      point: createPoint(1, 1),
      tacticalType: 'block',
    });
    expect(audio.play).not.toHaveBeenCalled();
    expect(haptics.impact).not.toHaveBeenCalled();
    expect(animations).toHaveLength(1);
    expect(animations[0]?.type).toBe('tactical_label');
    expect(onTacticalMove).toHaveBeenCalledWith('block', { row: 1, col: 1 });

    handler({
      type: 'tacticalMove',
      player: 'player2',
      controller: 'ai',
      point: createPoint(2, 2),
      tacticalType: 'fork',
    });
    expect(animations).toHaveLength(1);
  });
});
