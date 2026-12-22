import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../app/theme/index.js';
import '../../shared/i18n/index.js';
import { ResultDialog } from './components/ResultDialog.js';
import { useResultSequenceStore } from './store/resultSequenceStore.js';
import { useCelebratePhase } from './hooks/useCelebratePhase.js';

function TestCelebrationRunner({ isVictory }: { readonly isVictory: boolean }) {
  useCelebratePhase();
  const stars = useResultSequenceStore((s) => s.displayedStars);
  const xp = useResultSequenceStore((s) => s.displayedXp);
  const coins = useResultSequenceStore((s) => s.displayedCoins);
  const streak = useResultSequenceStore((s) => s.displayedWinStreak);
  const onSkip = useResultSequenceStore((s) => s.skip);

  return (
    <ThemeProvider theme={theme}>
      <ResultDialog
        open
        isVictory={isVictory}
        starsEarned={3}
        xpGained={30}
        coinsGained={100}
        animatedStars={stars}
        animatedXp={xp}
        animatedCoins={coins}
        winStreak={streak}
        onSkip={onSkip}
        consumesLife
        onContinue={vi.fn()}
        onReplay={vi.fn()}
      />
    </ThemeProvider>
  );
}

describe('ResultSequence Celebration Component with Fake Timers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useResultSequenceStore.getState().reset();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    cleanup();
    document.body.innerHTML = '';
  });

  it('reveals 3 stars sequentially (350ms each) and counts up XP/coins', () => {
    act(() => {
      useResultSequenceStore.getState().startSequence({
        isVictory: true,
        starsEarned: 3,
        xpGained: 30,
        coinsGained: 100,
        previousCoins: 0,
        previousStars: 0,
        previousWinStreak: 1,
        nextWinStreak: 2,
        fromLevelNumber: 1,
        toLevelNumber: 2,
        chapterUnlocked: false,
      });
      useResultSequenceStore.getState().dispatch({ type: 'FINISH_ILLUMINATE' });
    });

    render(<TestCelebrationRunner isVictory />);

    // Action buttons are active right from the start
    const replayBtn = screen.getByTestId('result-replay-button');
    expect(replayBtn).not.toBeNull();
    expect((replayBtn as HTMLButtonElement).disabled).toBe(false);

    // Before victory fanfare tail (~2150ms) -> 0 stars
    expect(screen.queryAllByTestId('star-filled').length).toBe(0);

    // Triggering slightly before end of victoryModal (~2150ms) -> 1 star
    act(() => {
      vi.advanceTimersByTime(2160);
    });
    expect(screen.getAllByTestId('star-filled').length).toBe(1);

    // After starIntervalMs (420ms) -> 2 stars
    act(() => {
      vi.advanceTimersByTime(420);
    });
    expect(screen.getAllByTestId('star-filled').length).toBe(2);

    // After starIntervalMs more -> 3 stars
    act(() => {
      vi.advanceTimersByTime(420);
    });
    expect(screen.getAllByTestId('star-filled').length).toBe(3);

    // After celebrate finish delay, full gains appear
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('result-xp-chip').textContent).toMatch(/\+30\s*XP/i);
    expect(screen.getByTestId('result-coins-pill').textContent).toMatch(/\+100\s*pièces/i);
    expect(screen.getByTestId('result-streak-chip')).toBeTruthy();
  });

  it('skips immediately to final state upon tap / skip', () => {
    act(() => {
      useResultSequenceStore.getState().startSequence({
        isVictory: true,
        starsEarned: 3,
        xpGained: 30,
        coinsGained: 100,
        previousCoins: 0,
        previousStars: 0,
        previousWinStreak: 0,
        nextWinStreak: 1,
        fromLevelNumber: 1,
        toLevelNumber: 2,
        chapterUnlocked: false,
      });
      useResultSequenceStore.getState().dispatch({ type: 'FINISH_ILLUMINATE' });
    });

    render(<TestCelebrationRunner isVictory />);

    // Fast-forward via tap on dialog paper
    const dialogPaper = screen.getByRole('dialog');
    fireEvent.click(dialogPaper);

    expect(screen.getAllByTestId('star-filled').length).toBe(3);
    expect(screen.getByTestId('result-xp-chip').textContent).toMatch(/\+30\s*XP/i);
    expect(screen.getByTestId('result-coins-pill').textContent).toMatch(/\+100\s*pièces/i);
  });
});
