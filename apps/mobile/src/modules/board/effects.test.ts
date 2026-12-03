import { describe, expect, it, vi } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import type { AudioPort, HapticsPort } from '../../shared/lib/ports/index.js';
import type { BoardAnimation } from './animations/types.js';
import { createEffectsHandler } from './effects/index.js';

describe('Board Effects Policy and Handler', () => {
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
    const onReplayIndicator = vi.fn();
    const handler = createEffectsHandler({
      audio,
      haptics,
      triggerAnimation: (a) => animations.push(a),
      onReplayIndicator,
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });
    return { audio, haptics, animations, onReplayIndicator, handler };
  }

  it('handles stonePlaced: human has audio, light vibration and animation', () => {
    const { audio, haptics, animations, handler } = setup();
    handler({
      type: 'stonePlaced',
      player: 'player1',
      controller: 'human',
      point: createPoint(0, 0),
    });
    expect(audio.play).toHaveBeenCalledWith('place', {
      volume: 1.0,
      rate: undefined,
      controller: 'human',
    });
    expect(haptics.impact).toHaveBeenCalledWith('light', { controller: 'human' });
    expect(animations[0]?.type).toBe('point_placed');
  });

  it('handles stonePlaced: AI triggers 150ms pop animation, with zero audio and zero vibration', () => {
    const { audio, haptics, animations, handler } = setup();
    handler({ type: 'stonePlaced', player: 'player2', controller: 'ai', point: createPoint(1, 1) });
    expect(audio.play).not.toHaveBeenCalled();
    expect(haptics.impact).not.toHaveBeenCalled();
    expect(animations).toHaveLength(1);
    expect(animations[0]?.type).toBe('point_placed');
    expect(animations[0]?.durationMs).toBe(150);
  });

  it('handles squareFormed: human has full audio, medium vibration, and animation', () => {
    const { audio, haptics, animations, handler } = setup();
    handler({
      type: 'squareFormed',
      player: 'player1',
      controller: 'human',
      square: dummySquare,
      comboCount: 1,
    });
    expect(audio.play).toHaveBeenCalledWith('square', {
      volume: 1.0,
      rate: undefined,
      controller: 'human',
    });
    expect(haptics.impact).toHaveBeenCalledWith('medium', { controller: 'human' });
    expect(animations[0]?.type).toBe('square_formed');

    handler({
      type: 'squareFormed',
      player: 'player1',
      controller: 'human',
      square: dummySquare,
      comboCount: 3,
    });
    expect(audio.play).toHaveBeenCalledWith('combo', {
      volume: 1.0,
      rate: 1.3,
      controller: 'human',
    });
  });

  it('handles squareFormed: AI triggers no audio, no animation, and no vibration', () => {
    const { audio, haptics, animations, handler } = setup();
    handler({
      type: 'squareFormed',
      player: 'player2',
      controller: 'ai',
      square: dummySquare,
      comboCount: 1,
    });
    expect(audio.play).not.toHaveBeenCalled();
    expect(haptics.impact).not.toHaveBeenCalled();
    expect(animations).toHaveLength(0);
  });

  it('handles bonusTurn: human triggers replay indicator without audio, AI triggers nothing', () => {
    const { audio, haptics, onReplayIndicator, handler } = setup();
    handler({ type: 'bonusTurn', player: 'player1', controller: 'human' });
    expect(audio.play).not.toHaveBeenCalled();
    expect(onReplayIndicator).toHaveBeenCalledWith('player1');
    expect(haptics.impact).not.toHaveBeenCalled();

    vi.clearAllMocks();
    handler({ type: 'bonusTurn', player: 'player2', controller: 'ai' });
    expect(audio.play).not.toHaveBeenCalled();
    expect(onReplayIndicator).not.toHaveBeenCalled();
    expect(haptics.impact).not.toHaveBeenCalled();
  });

  it('handles gameOver: human winner plays win, AI winner plays lose, with heavy vibration', () => {
    const { audio, haptics, handler } = setup();
    handler({ type: 'gameOver', player: 'player1', winner: 'player1', controller: 'human' });
    expect(audio.play).toHaveBeenCalledWith('win', {
      volume: 1.0,
      rate: undefined,
      controller: 'human',
    });
    expect(haptics.impact).toHaveBeenCalledWith('heavy', { controller: 'human' });

    vi.clearAllMocks();
    handler({ type: 'gameOver', player: 'player2', winner: 'player2', controller: 'ai' });
    expect(audio.play).toHaveBeenCalledWith('lose', {
      volume: 1.0,
      rate: undefined,
      controller: 'ai',
    });
    expect(haptics.impact).toHaveBeenCalledWith('heavy', { controller: 'ai' });

    vi.clearAllMocks();
    handler({ type: 'gameOver', player: 'player2', winner: 'player2', controller: 'human' });
    expect(audio.play).toHaveBeenCalledWith('win', {
      volume: 1.0,
      rate: undefined,
      controller: 'human',
    });
    expect(haptics.impact).toHaveBeenCalledWith('heavy', { controller: 'human' });
  });

  it('respects sound and haptics disabled settings', () => {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const handler = createEffectsHandler({
      audio,
      haptics,
      soundEnabled: () => false,
      hapticsEnabled: () => false,
    });
    handler({
      type: 'stonePlaced',
      player: 'player1',
      controller: 'human',
      point: createPoint(0, 0),
    });
    expect(audio.play).not.toHaveBeenCalled();
    expect(haptics.impact).not.toHaveBeenCalled();
  });
});
