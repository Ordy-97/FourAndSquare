import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import {
  resetFeatureFlagOverrides,
  setFeatureFlagOverride,
} from '../../../../shared/config/index.js';
import '../../../../shared/i18n/index.js';
import { ResultDialog } from '../ResultDialog.js';
import { useCelebratePhase } from '../../hooks/useCelebratePhase.js';
import { useResultSequenceStore } from '../../store/resultSequenceStore.js';

const SLOT_CFG = { motif: 'fork' as const, challenge: { kind: 'moves' as const, value: 12 } };
const EARNED = { win: true, motif: true, challenge: true };

function SlotRunner() {
  useCelebratePhase();
  const stars = useResultSequenceStore((s) => s.displayedStars);
  return (
    <ThemeProvider theme={theme}>
      <ResultDialog
        open
        isVictory
        starsEarned={3}
        starSlotsConfig={SLOT_CFG}
        earnedSlots={EARNED}
        newlyEarnedSlots={EARNED}
        xpGained={30}
        coinsGained={100}
        animatedStars={stars}
        consumesLife
        onContinue={vi.fn()}
        onReplay={vi.fn()}
      />
    </ThemeProvider>
  );
}

function startLevel3Celebrate() {
  useResultSequenceStore.getState().startSequence({
    isVictory: true,
    starsEarned: 3,
    xpGained: 30,
    coinsGained: 100,
    previousCoins: 0,
    previousStars: 0,
    previousWinStreak: 0,
    nextWinStreak: 1,
    fromLevelNumber: 3,
    toLevelNumber: 4,
    chapterUnlocked: true,
  });
  useResultSequenceStore.getState().dispatch({ type: 'FINISH_ILLUMINATE' });
}

function readFilled(slot: 'win' | 'motif' | 'challenge'): string | null {
  return screen.getByTestId(`victory-slot-${slot}`).getAttribute('data-filled');
}

describe('VictoryStarSlots sound-synced reveal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setFeatureFlagOverride('motifs', true);
    useResultSequenceStore.getState().reset();
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    cleanup();
    resetFeatureFlagOverrides();
  });

  it('keeps level 3+ VictoryStarSlots unlit until each star sound step fires', () => {
    act(startLevel3Celebrate);
    render(<SlotRunner />);
    expect([readFilled('win'), readFilled('motif'), readFilled('challenge')]).toEqual([
      'false',
      'false',
      'false',
    ]);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(readFilled('win')).toBe('false');

    act(() => {
      vi.advanceTimersByTime(660);
    });
    expect([readFilled('win'), readFilled('motif'), readFilled('challenge')]).toEqual([
      'true',
      'false',
      'false',
    ]);

    act(() => {
      vi.advanceTimersByTime(420);
    });
    expect([readFilled('win'), readFilled('motif'), readFilled('challenge')]).toEqual([
      'true',
      'true',
      'false',
    ]);

    act(() => {
      vi.advanceTimersByTime(420);
    });
    expect([readFilled('win'), readFilled('motif'), readFilled('challenge')]).toEqual([
      'true',
      'true',
      'true',
    ]);
  });
});
