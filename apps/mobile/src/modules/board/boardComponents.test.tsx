import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { createGame } from '@fourandsquare/game-core';
import '../../shared/i18n/index.js';
import { TurnTimer } from './components/TurnTimer.js';
import { PlaygroundScoreCard } from './dev/PlaygroundScoreCard.js';

describe('Board Component Tests (Chrono, Replay Pill, AI Thinking)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('TurnTimer: countdown decreases second by second and the bar empties', () => {
    const { container } = render(
      <TurnTimer
        activePlayer="player1"
        turnDurationMs={10000}
        movesCount={0}
        isChrono={true}
        isGameOver={false}
      />,
    );

    expect(screen.getByTestId('turn-timer-text').textContent).toContain('10 s');
    const bar = screen.getByTestId('turn-timer-bar');
    expect(bar.style.width).toBe('100%');

    // 1 second passes -> 9s, ~90%
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('turn-timer-text').textContent).toContain('9 s');

    // 6 more seconds pass (7s total) -> 3s remaining, bar enters alert color
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByTestId('turn-timer-text').textContent).toContain('3 s');

    // 3 more seconds pass (10s total) -> bar empties to 0%
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('turn-timer-text').textContent).toContain('0 s');
    expect(bar.style.width).toBe('0%');
    expect(container).toBeTruthy();
  });

  it('PlaygroundScoreCard: replay pill only appears on the replaying player card', () => {
    const state = createGame({ nbRow: 4, nbCol: 4 });

    const { rerender } = render(
      <PlaygroundScoreCard
        state={state}
        vsAi={false}
        isBonusTurn={true}
        isChrono={false}
        aiThinking={false}
      />,
    );

    // Player 1 is active with isBonusTurn=true -> pill in P1 card
    const p1Card = screen.getByTestId('player1-card');
    const p2Card = screen.getByTestId('player2-card');
    expect(p1Card.textContent).toContain('Rejoue');
    expect(p2Card.textContent).not.toContain('Rejoue');

    // With isBonusTurn=false -> no pill anywhere
    rerender(
      <PlaygroundScoreCard
        state={state}
        vsAi={false}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={false}
      />,
    );
    expect(screen.queryByTestId('replay-pill')).toBeNull();
  });

  it('PlaygroundScoreCard: "L\'IA réfléchit…" appears during AI thinking then disappears', () => {
    const state = createGame({ nbRow: 4, nbCol: 4 });

    const { rerender } = render(
      <PlaygroundScoreCard
        state={state}
        vsAi={true}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={true}
      />,
    );

    const thinkingChip = screen.getByTestId('ai-thinking-chip');
    expect(thinkingChip.textContent).toContain("L'IA réfléchit…");

    // Once thinking ends, the chip disappears and normal turn chip is shown
    rerender(
      <PlaygroundScoreCard
        state={state}
        vsAi={true}
        isBonusTurn={false}
        isChrono={false}
        aiThinking={false}
      />,
    );
    expect(screen.queryByTestId('ai-thinking-chip')).toBeNull();
    expect(screen.getByTestId('turn-status-chip').textContent).toContain('Tour : Joueur 1');
  });
});
