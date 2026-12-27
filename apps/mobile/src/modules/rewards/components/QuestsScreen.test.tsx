import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { defaultEconomyData, setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { DEFAULT_REWARDS_DATA } from '../model/index.js';
import {
  resetRewardsPorts,
  resetRewardsStoragePort,
  setRewardsClock,
  setRewardsStoragePort,
} from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { MapQuestsWidget } from './MapQuestsWidget.js';
import { QuestsScreen } from './QuestsScreen.js';

describe('QuestsScreen & MapQuestsWidget', () => {
  const now = new Date(2026, 11, 22, 12, 0, 0, 0).getTime();

  beforeEach(() => {
    setFeatureFlagOverride('rewards', true);
    setRewardsClock({ now: () => now });
    setRewardsStoragePort(createMemoryStorage());
    setEconomyStoragePort(createMemoryStorage());
    useEconomyStore.setState({ ...defaultEconomyData, coins: 10, isLoaded: true });
    useRewardsStore.setState({
      ...DEFAULT_REWARDS_DATA,
      isLoaded: true,
      quests: {
        dayKey: '2026-12-22',
        processedEventIds: [],
        dailyChestClaimed: false,
        items: [
          { id: 'winLevels', progress: 2, target: 2, coins: 20, claimed: true },
          { id: 'formSquares', progress: 12, target: 12, coins: 30, claimed: false },
          { id: 'threeStars', progress: 0, target: 1, coins: 40, claimed: false },
        ],
      },
    });
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetRewardsPorts();
    resetRewardsStoragePort();
  });

  it('shows badge count on MapQuestsWidget and renders all 3 quest states on QuestsScreen', async () => {
    render(
      <MemoryRouter>
        <MapQuestsWidget />
        <QuestsScreen recommendedLevel={{ levelId: 'level-19', levelNumber: 19, stars: 2 }} />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('map-quests-badge').textContent).toBe('1');
    expect(screen.getByTestId('quest-card-winLevels').getAttribute('data-quest-status')).toBe(
      'claimed',
    );
    expect(screen.getByTestId('quest-card-formSquares').getAttribute('data-quest-status')).toBe(
      'claimable',
    );
    expect(screen.getByTestId('quest-card-threeStars').getAttribute('data-quest-status')).toBe(
      'todo',
    );
    expect(screen.getByText(/Jouer le niveau 19/)).toBeTruthy();

    fireEvent.click(screen.getByTestId('quest-claim-formSquares'));
    await waitFor(() => {
      expect(useEconomyStore.getState().coins).toBe(40);
      expect(screen.getByTestId('quest-card-formSquares').getAttribute('data-quest-status')).toBe(
        'claimed',
      );
    });
  });
});
