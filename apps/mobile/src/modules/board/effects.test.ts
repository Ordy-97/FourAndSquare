import { describe, expect, it, vi } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import type { AudioPort, HapticsPort } from '../../shared/lib/ports/index.js';
import type { BoardAnimation } from './animations/types.js';
import { createEffectsHandler } from './effects/index.js';

describe('Board Effects Handler', () => {
  const dummySquare = {
    key: '0,0:1',
    topLeft: createPoint(0, 0),
    size: 1,
    corners: [createPoint(0, 0), createPoint(0, 1), createPoint(1, 0), createPoint(1, 1)] as const,
    completedBy: 'player1' as const,
  };

  it('triggers audio, haptics, and animation on stonePlaced', () => {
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

    handler({ type: 'stonePlaced', player: 'player1', point: createPoint(0, 0) });
    expect(audio.play).toHaveBeenCalledWith('place');
    expect(haptics.impact).toHaveBeenCalledWith('light');
    expect(animations).toHaveLength(1);
    expect(animations[0]?.type).toBe('point_placed');
  });

  it('plays square or combo audio with pitch rate and medium haptics on squareFormed', () => {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const handler = createEffectsHandler({
      audio,
      haptics,
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });

    handler({ type: 'squareFormed', player: 'player1', square: dummySquare, comboCount: 1 });
    expect(audio.play).toHaveBeenCalledWith('square');
    expect(haptics.impact).toHaveBeenCalledWith('medium');

    handler({ type: 'squareFormed', player: 'player1', square: dummySquare, comboCount: 3 });
    expect(audio.play).toHaveBeenCalledWith('combo', { rate: 1.3 });
  });

  it('triggers success haptics and banner on bonusTurn', () => {
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const triggerBanner = vi.fn();
    const handler = createEffectsHandler({
      audio: { play: vi.fn() },
      haptics,
      triggerBanner,
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });

    handler({ type: 'bonusTurn', player: 'player1' });
    expect(haptics.impact).toHaveBeenCalledWith('success');
    expect(triggerBanner).toHaveBeenCalled();
  });

  it('plays win/lose audio and heavy haptics on gameOver', () => {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const handler = createEffectsHandler({
      audio,
      haptics,
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });

    handler({ type: 'gameOver', winner: 'player1' });
    expect(audio.play).toHaveBeenCalledWith('win');
    expect(haptics.impact).toHaveBeenCalledWith('heavy');

    handler({ type: 'gameOver', winner: 'player2' });
    expect(audio.play).toHaveBeenCalledWith('lose');
  });

  it('respects soundEnabled and hapticsEnabled preferences when disabled', () => {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const handler = createEffectsHandler({
      audio,
      haptics,
      soundEnabled: () => false,
      hapticsEnabled: () => false,
    });

    handler({ type: 'stonePlaced', player: 'player1', point: createPoint(0, 0) });
    expect(audio.play).not.toHaveBeenCalled();
    expect(haptics.impact).not.toHaveBeenCalled();
  });
});
