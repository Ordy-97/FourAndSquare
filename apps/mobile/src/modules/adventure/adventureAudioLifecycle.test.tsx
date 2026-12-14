import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../app/theme/index.js';
import '../../shared/i18n/index.js';
import { getBoardAudio } from '../board/index.js';
import { LevelModal } from './components/LevelModal/index.js';
import { ResultDialog } from './components/ResultDialog.js';
import { adventureLevelSchema } from './model/schema.js';
import { useCelebratePhase } from './hooks/useCelebratePhase.js';
import { useResultSequenceStore } from './store/resultSequenceStore.js';

function VictoryLifecycleRunner({ open }: { readonly open: boolean }) {
  useCelebratePhase();
  const stars = useResultSequenceStore((s) => s.displayedStars);
  return (
    <ThemeProvider theme={theme}>
      <ResultDialog
        open={open}
        isVictory
        starsEarned={3}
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

describe('Adventure Audio Sequencing and Lifecycle', () => {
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
    vi.restoreAllMocks();
  });

  it('plays victoryModal first, then star chimes sequentially, and stops on unmount', () => {
    const audio = getBoardAudio();
    const playSpy = vi.spyOn(audio, 'play');
    const stopSpy = vi.spyOn(audio, 'stop');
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

    const { unmount } = render(<VictoryLifecycleRunner open />);
    expect(stopSpy).toHaveBeenCalledWith('win');
    expect(playSpy).toHaveBeenCalledWith('victoryModal', expect.objectContaining({ rate: 1 }));
    expect(playSpy.mock.calls.filter((c) => c[0] === 'star')).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(3010);
    });
    expect(stopSpy).toHaveBeenCalledWith('victoryModal');
    expect(playSpy.mock.calls.filter((c) => c[0] === 'star')).toHaveLength(1);

    act(() => {
      vi.advanceTimersByTime(420 * 2 + 50);
    });
    expect(playSpy.mock.calls.filter((c) => c[0] === 'star')).toHaveLength(3);

    unmount();
    expect(stopSpy).toHaveBeenCalledWith('victoryModal');
    expect(stopSpy).toHaveBeenCalledWith('star');
  });

  it('stops dialogOpen immediately when LevelModal closes', () => {
    const audio = getBoardAudio();
    const stopSpy = vi.spyOn(audio, 'stop');
    const level = adventureLevelSchema.parse({
      id: 'level-1',
      number: 1,
      chapterId: 'chapter-1',
      nameKey: 'adventure.levels.1.name',
      showAids: true,
      config: {
        nbRow: 3,
        nbCol: 3,
        only: true,
        totalPoint: 1,
        coups: 4,
        coup2: 5,
        coup3: 4,
        victoryCondition: 'targetScore',
        mode: 'normal',
      },
    });
    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <LevelModal level={level} open={true} onClose={vi.fn()} />
      </ThemeProvider>,
    );
    rerender(
      <ThemeProvider theme={theme}>
        <LevelModal level={level} open={false} onClose={vi.fn()} />
      </ThemeProvider>,
    );
    expect(stopSpy).toHaveBeenCalledWith('dialogOpen');
  });
});
