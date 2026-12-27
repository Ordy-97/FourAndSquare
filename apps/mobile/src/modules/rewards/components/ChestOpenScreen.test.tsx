import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { defaultEconomyData, setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { MINUTE_MS } from '../config/index.js';
import { DEFAULT_REWARDS_DATA } from '../model/index.js';
import {
  resetRewardsPorts,
  resetRewardsStoragePort,
  setRewardsClock,
  setRewardsRandom,
  setRewardsStoragePort,
} from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { ChestOpenScreen } from './ChestOpenScreen.js';

describe('ChestOpenScreen', () => {
  const now = new Date(2026, 11, 22, 12, 0, 0, 0).getTime();

  beforeEach(() => {
    setRewardsClock({ now: () => now });
    setRewardsRandom({ next: () => 0.5 });
    setRewardsStoragePort(createMemoryStorage());
    setEconomyStoragePort(createMemoryStorage());
    useEconomyStore.setState({ ...defaultEconomyData, coins: 0, isLoaded: true });
    useRewardsStore.setState({
      ...DEFAULT_REWARDS_DATA,
      isLoaded: true,
      chests: {
        ...DEFAULT_REWARDS_DATA.chests,
        slots: [
          {
            id: 'c1',
            kind: 'bois',
            source: 'adventure',
            sourceId: 's1',
            earnedAt: now - 20 * MINUTE_MS,
            startedAt: now - 20 * MINUTE_MS,
            durationMs: 15 * MINUTE_MS,
            readyAt: now - 5 * MINUTE_MS,
          },
        ],
      },
    });
  });

  afterEach(() => {
    resetRewardsPorts();
    resetRewardsStoragePort();
    vi.restoreAllMocks();
  });

  it('jumps straight to summary under prefers-reduced-motion and persists reward immediately', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(
      <MemoryRouter initialEntries={['/rewards/open/c1']}>
        <Routes>
          <Route path="/rewards/open/:chestId" element={<ChestOpenScreen />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('chest-open-tap-target'));
    await waitFor(() => {
      expect(screen.getByTestId('chest-open-summary')).toBeTruthy();
      expect(useEconomyStore.getState().coins).toBeGreaterThanOrEqual(20);
    });
  });

  it('opens directly on summary when reopening an already opened chest result', () => {
    useRewardsStore.setState({
      ...DEFAULT_REWARDS_DATA,
      isLoaded: true,
      chests: {
        ...DEFAULT_REWARDS_DATA.chests,
        recentOpenedResults: [
          {
            chestId: 'c-prev',
            kind: 'argent',
            openedAt: now,
            contents: {
              coins: 120,
              bonuses: { hint: 1 },
              lives: 0,
              frameId: null,
              frameFallbackCoins: 0,
            },
          },
        ],
      },
    });
    render(
      <MemoryRouter initialEntries={['/rewards/open/c-prev']}>
        <Routes>
          <Route path="/rewards/open/:chestId" element={<ChestOpenScreen />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('chest-open-summary').textContent).toContain('+120');
  });
});
