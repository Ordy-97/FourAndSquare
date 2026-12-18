import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import '../../../shared/i18n/index.js';
import { LocalLevelRepository } from '../../adventure/index.js';
import {
  ChapterSanctuary,
  SanctuaryScreen,
  setSanctuaryStoragePort,
  useSanctuaryStore,
} from '../index.js';

describe('Sanctuary UI views', () => {
  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('renders ChapterSanctuary unlocked button with 4-segment gauge and locked silhouette without gauge', async () => {
    const chapters = await new LocalLevelRepository().getChapters();
    const ch1 = chapters[0];
    const ch2 = chapters[1];
    if (!ch1 || !ch2) throw new Error('Expected chapters');
    const onOpen = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <ChapterSanctuary
          chapterId={ch1.id}
          chapterNumber={1}
          colorKey={ch1.colorKey}
          sanctuary={ch1.sanctuary}
          builtTiers={2}
          isUnlocked={true}
          lastLevelXPercent={50}
          onOpen={onOpen}
        />
        <ChapterSanctuary
          chapterId={ch2.id}
          chapterNumber={2}
          colorKey={ch2.colorKey}
          sanctuary={ch2.sanctuary}
          builtTiers={0}
          isUnlocked={false}
          lastLevelXPercent={50}
          onOpen={onOpen}
        />
      </ThemeProvider>,
    );

    const ch1Btn = screen.getByTestId('chapter-sanctuary-1');
    expect(ch1Btn.getAttribute('data-built-tiers')).toBe('2');
    expect(screen.getByTestId('chapter-sanctuary-gauge-1')).toBeTruthy();
    fireEvent.click(ch1Btn);
    expect(onOpen).toHaveBeenCalledWith('chapter-1');

    expect(screen.getByTestId('chapter-sanctuary-2').getAttribute('data-unlocked')).toBe('false');
    expect(screen.queryByTestId('chapter-sanctuary-gauge-2')).toBeNull();
  });

  it('renders SanctuaryScreen with built tier, current tier stone progress, and future costs', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    const memory = createMemoryStorage();
    setSanctuaryStoragePort(memory);
    await useSanctuaryStore.getState().reset();

    const chapters = await new LocalLevelRepository().getChapters();
    const ch1 = chapters[0];
    if (!ch1) throw new Error('Expected ch1');
    useSanctuaryStore.setState({
      isLoaded: true,
      progress: { 'chapter-1': { builtTiers: 1, stones: 2 } },
      reserve: 3,
      pendingBuilds: [],
      buildsWatched: 1,
      lastBuild: {
        chapterId: 'chapter-1',
        fromTier: 0,
        toTier: 1,
        rewardIds: ['frame_ch1_ink'],
        stonesGained: 2,
      },
      creditedAttemptIds: [],
    });

    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <SanctuaryScreen
            chapterId="chapter-1"
            chapters={[
              {
                id: ch1.id,
                number: ch1.number,
                colorKey: ch1.colorKey,
                unlocked: true,
                sanctuary: ch1.sanctuary,
              },
            ]}
          />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('sanctuary-screen')).toBeTruthy();
    expect(screen.getByTestId('sanctuary-tier-row-1').getAttribute('data-state')).toBe('built');
    expect(screen.getByTestId('sanctuary-tier-row-2').getAttribute('data-state')).toBe('current');
    expect(screen.getByTestId('sanctuary-tier-row-2').textContent).toMatch(/2 \/ 3/);
    expect(screen.getByTestId('sanctuary-tier-row-3').getAttribute('data-state')).toBe('locked');
    expect(screen.getByTestId('sanctuary-replay-button')).toBeTruthy();
  });

  it('displays stored surplus stones on completed sanctuary card and screen', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    const chapters = await new LocalLevelRepository().getChapters();
    const ch1 = chapters[0];
    if (!ch1) throw new Error('Expected ch1');
    useSanctuaryStore.setState({
      isLoaded: true,
      progress: { 'chapter-1': { builtTiers: 4, stones: 3 } },
      reserve: 0,
      pendingBuilds: [],
      buildsWatched: 4,
      lastBuild: null,
      creditedAttemptIds: [],
    });

    const pageChap = {
      id: ch1.id,
      number: ch1.number,
      colorKey: ch1.colorKey,
      unlocked: true,
      sanctuary: ch1.sanctuary,
    };
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ChapterSanctuary
            chapterId={ch1.id}
            chapterNumber={1}
            colorKey={ch1.colorKey}
            sanctuary={ch1.sanctuary}
            builtTiers={4}
            stones={3}
            isUnlocked={true}
            lastLevelXPercent={50}
            onOpen={vi.fn()}
          />
          <SanctuaryScreen chapterId="chapter-1" chapters={[pageChap]} />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('chapter-sanctuary-gauge-1').textContent).toContain('+3');
    expect(screen.getByTestId('sanctuary-surplus-notice').textContent).toContain('3');
  });
});
