// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { AudioPort, HapticsPort } from '../../shared/lib/ports/index.js';
import { createEffectsHandler } from './effects/index.js';
import { useGameSession } from './session/useGameSession.js';
import { FakeClock, FakeScheduler } from './testUtils/fakePorts.js';

describe('useGameSession and createEffectsHandler GameOver Integration', () => {
  it('plays "lose" audio and triggers heavy vibration when player loses vs AI', () => {
    const audio: AudioPort = { play: vi.fn(), stop: vi.fn() };
    const haptics: HapticsPort = { impact: vi.fn(), vibrate: vi.fn() };
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();

    const handler = createEffectsHandler({
      audio,
      haptics,
      soundEnabled: () => true,
      hapticsEnabled: () => true,
    });

    // Blocking puzzle: AI (player 2) has 3 corners and coups is 1.
    // If player 1 plays (2, 2) instead of blocking (1, 1), coups are exhausted
    // and player 1 loses to AI (winner = player2).
    const { result } = renderHook(() =>
      useGameSession(
        {
          nbRow: 3,
          nbCol: 3,
          coups: 1,
          victoryCondition: 'noConcede',
          pointToHit: { row: 1, col: 1 },
          preList: [
            { point: { row: 0, col: 0 }, player: 'player2' },
            { point: { row: 0, col: 1 }, player: 'player2' },
            { point: { row: 1, col: 0 }, player: 'player2' },
          ],
        },
        {
          vsAi: true,
          onEvent: handler,
          ports: { clock, scheduler },
        },
      ),
    );

    // Human plays (2, 2) -> fails puzzle -> AI wins
    act(() => result.current.play({ row: 2, col: 2 }));

    expect(result.current.result.isGameOver).toBe(true);
    expect(result.current.result.winner).toBe('player2');
    expect(result.current.result.isVictory).toBe(false);

    expect(audio.play).toHaveBeenCalledWith('lose', {
      volume: 1.0,
      rate: undefined,
      controller: 'ai',
    });
    expect(haptics.impact).toHaveBeenCalledWith('heavy', { controller: 'ai' });
  });
});
