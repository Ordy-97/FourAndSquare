import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { defaultEconomyData, setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { MINUTE_MS } from '../config/index.js';
import { DEFAULT_REWARDS_DATA } from '../model/index.js';
import {
  resetRewardsPorts,
  resetRewardsStoragePort,
  setRewardsClock,
  setRewardsStoragePort,
} from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { RewardsScreen } from './RewardsScreen.js';

describe('RewardsScreen', () => {
  const now = new Date(2026, 11, 22, 12, 0, 0, 0).getTime();

  beforeEach(() => {
    setFeatureFlagOverride('rewards', true);
    setRewardsClock({ now: () => now });
    setRewardsStoragePort(createMemoryStorage());
    setEconomyStoragePort(createMemoryStorage());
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
            earnedAt: now - 16 * MINUTE_MS,
            startedAt: now - 16 * MINUTE_MS,
            durationMs: 15 * MINUTE_MS,
            readyAt: now - MINUTE_MS,
          },
          {
            id: 'c2',
            kind: 'argent',
            source: 'adventure',
            sourceId: 's2',
            earnedAt: now,
            startedAt: now,
            durationMs: 42 * MINUTE_MS,
            readyAt: null,
          },
        ],
      },
    });
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetRewardsPorts();
    resetRewardsStoragePort();
  });

  it('refuses speed-up without enough coins and succeeds when balance covers cost', async () => {
    useEconomyStore.setState({ ...defaultEconomyData, coins: 10, isLoaded: true });
    render(
      <MemoryRouter>
        <RewardsScreen
          chapterInfo={{ chapterNumber: 4, chapterStars: 21, requiredStars: 24, claimed: false }}
        />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('rewards-daily-gift-card')).toBeTruthy();
    expect(screen.getByTestId('rewards-star-chest-card').textContent).toContain('21/24');
    fireEvent.click(screen.getByTestId('reward-slot-pending-c2'));
    fireEvent.click(screen.getByTestId('pending-chest-speedup-btn'));
    await waitFor(() => {
      expect(screen.getByText(/Il te manque 32 pièces/)).toBeTruthy();
    });

    useEconomyStore.setState({ coins: 50 });
    fireEvent.click(screen.getByTestId('pending-chest-speedup-btn'));
    await waitFor(() => {
      expect(useEconomyStore.getState().coins).toBe(8);
      expect(screen.getByTestId('reward-slot-ready-c2')).toBeTruthy();
    });
  });
});
