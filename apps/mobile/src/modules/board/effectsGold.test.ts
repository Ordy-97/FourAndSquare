import { describe, expect, it, vi } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import type { AudioPort, HapticsPort } from '../../shared/lib/ports/index.js';
import type { BoardAnimation } from './animations/types.js';
import { createEffectsHandler } from './effects/index.js';

describe('Board Effects - Gold Square Indicator', () => {
  const dummySquare = {
    key: '0,0:1',
    topLeft: createPoint(0, 0),
    size: 1,
    corners: [createPoint(0, 0), createPoint(0, 1), createPoint(1, 0), createPoint(1, 1)] as const,
    completedBy: 'player1' as const,
  };

  function setup() {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const animations: BoardAnimation[] = [];
    const handler = createEffectsHandler({
      audio,
      haptics,
      triggerAnimation: (a) => animations.push(a),
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });
    return { animations, handler };
  }

  it('emits gold_bonus_label for human and AI when isGold is true, and skips when false', () => {
    const human = setup();
    human.handler({
      type: 'squareFormed',
      player: 'player1',
      controller: 'human',
      square: dummySquare,
      comboCount: 1,
      isGold: true,
    });
    expect(human.animations.some((a) => a.type === 'gold_bonus_label')).toBe(true);

    const ai = setup();
    ai.handler({
      type: 'squareFormed',
      player: 'player2',
      controller: 'ai',
      square: dummySquare,
      comboCount: 1,
      isGold: true,
    });
    expect(ai.animations.map((a) => a.type)).toEqual(['gold_bonus_label']);

    const normal = setup();
    normal.handler({
      type: 'squareFormed',
      player: 'player1',
      controller: 'human',
      square: dummySquare,
      comboCount: 1,
      isGold: false,
    });
    expect(normal.animations.some((a) => a.type === 'gold_bonus_label')).toBe(false);
  });
});
