import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../app/theme/index.js';
import '../../shared/i18n/index.js';
import { createMemoryStorage } from '../../shared/storage/index.js';
import { setEconomyStoragePort, useEconomyStore } from '../economy/index.js';
import { AdventurePlayScreen } from './components/AdventurePlayScreen.js';
import { MapScreen } from './components/MapScreen.js';
import { LocalLevelRepository } from './services/levelRepository.js';
import { setAdventureStoragePort } from './storage/adventureStorage.js';
import { markFirstLaunchDone, setTutorialStoragePort } from './storage/tutorialStorage.js';

vi.mock('lottie-web/build/player/lottie_light.min.js', () => ({
  default: {
    loadAnimation: () => ({
      play: vi.fn(),
      pause: vi.fn(),
      goToAndStop: vi.fn(),
      destroy: vi.fn(),
    }),
  },
}));

describe('Adventure Map Components', () => {
  beforeEach(async () => {
    setEconomyStoragePort(createMemoryStorage());
    setAdventureStoragePort(createMemoryStorage());
    setTutorialStoragePort(createMemoryStorage());
    await useEconomyStore.getState().reset();
    await markFirstLaunchDone();
  });

  function renderMap() {
    return render(
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={['/']}>
          <MapScreen />
        </MemoryRouter>
      </ThemeProvider>,
    );
  }

  it('renders Map with active Level 1, locked Chapter 2 portal, and locked Level 2', async () => {
    renderMap();

    // Wait for async chapters to load
    await waitFor(() => {
      expect(screen.getByTestId('adventure-map')).toBeTruthy();
    });

    // Level 1 should be unlocked with player pawn
    const level1 = screen.getByTestId('level-node-1');
    expect(level1).toBeTruthy();
    expect(screen.getByTestId('player-pawn')).toBeTruthy();

    // Level 2 should be locked
    const level2 = screen.getByTestId('level-node-2');
    expect(level2).toHaveProperty('disabled', true);

    // Chapter 2 portal should be locked with 9 required stars
    const portals = screen.getAllByTestId('chapter-portal-locked');
    expect(portals[0]?.textContent).toContain('9');
  });

  it('shows stars on completed level and opens objective drawer on node tap', async () => {
    // Complete level 1 with 3 stars
    await useEconomyStore.getState().recordVictory(1, 3);
    renderMap();

    await waitFor(() => {
      expect(screen.getByTestId('adventure-map')).toBeTruthy();
    });

    // Level 2 is now active
    const level2 = screen.getByTestId('level-node-2');
    expect(level2).not.toHaveProperty('disabled', true);

    // Floating play button exists
    const playBtn = screen.getByTestId('floating-play-button');
    expect(playBtn).toBeTruthy();

    // Tap level 1 pastille -> opens objective dialog
    const level1 = screen.getByTestId('level-node-1');
    fireEvent.click(level1);

    await waitFor(() => {
      expect(screen.getByTestId('objective-dialog')).toBeTruthy();
    });

    // Objective dialog contains start button and 3-star criteria
    expect(screen.getByTestId('start-level-button')).toBeTruthy();
    expect(screen.getByTestId('level-modal-stars')).toBeTruthy();
    expect(screen.getByTestId('star-criterion-1')).toBeTruthy();
    expect(screen.getByTestId('star-criterion-2')).toBeTruthy();
    expect(screen.getByTestId('star-criterion-3')).toBeTruthy();
  });

  it('AdventurePlayScreen: renders coach strip with fixed height without overlapping the board', async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={['/adventure/play/level-1']}>
          <Routes>
            <Route path="/adventure/play/:levelId" element={<AdventurePlayScreen />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('coach-strip')).toBeTruthy();
    });

    const strip = screen.getByTestId('coach-strip');
    expect(strip).toBeTruthy();
    expect(window.getComputedStyle(strip).minHeight).toBe('48px');

    const board = screen.getByTestId('board-canvas');
    expect(board).toBeTruthy();
  });

  it('renders ComingSoonBanner only when the last level is completed', async () => {
    const repo = new LocalLevelRepository();
    const chapters = await repo.getChapters();
    const lastChapter = chapters[chapters.length - 1];
    if (!lastChapter) throw new Error('Expected at least one chapter');
    const lastLevel = lastChapter.levels[lastChapter.levels.length - 1];
    if (!lastLevel) throw new Error('Expected at least one level');

    renderMap();
    await waitFor(() => {
      expect(screen.getByTestId('adventure-map')).toBeTruthy();
    });
    expect(screen.queryByTestId('coming-soon-banner')).toBeNull();

    await useEconomyStore.getState().recordVictory(lastLevel.number, 3);
    renderMap();
    await waitFor(() => {
      expect(screen.getByTestId('coming-soon-banner')).toBeTruthy();
    });
    expect(screen.getByTestId('coming-soon-title').textContent).toBe('Tu es allé au bout !');
  });
});
