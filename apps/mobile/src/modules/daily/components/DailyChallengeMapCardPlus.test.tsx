import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { i18n } from '../../../shared/i18n/index.js';
import { setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import { resetDailyClock, setDailyClock } from '../services/dailyClock.js';
import { getDailyStorage, setDailyStoragePort } from '../storage/dailyStorage.js';
import { DailyChallengeMapCard } from './DailyChallengeMapCard.js';

function renderDailyCard() {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <DailyChallengeMapCard />
      </MemoryRouter>
    </I18nextProvider>,
  );
}

describe('DailyChallengeMapCard — Lot 4 flame & freeze', () => {
  beforeEach(async () => {
    setEconomyStoragePort(createMemoryStorage());
    setDailyStoragePort(createMemoryStorage());
    setDailyClock({ now: () => Date.UTC(2026, 11, 8, 19, 0, 0) });
    resetFeatureFlagOverrides();
    setFeatureFlagOverride('dailyPlus', true);
    await useEconomyStore.getState().reset();
    await useEconomyStore.getState().recordVictory(3, 3);
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetDailyClock();
    vi.restoreAllMocks();
  });

  it('shows outline flame before solving today and lit flame with flake when solved and freeze ready', async () => {
    await getDailyStorage().save({
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 6,
      bestStreak: 6,
      lastCompletedDate: '2026-12-07',
      freezes: 1,
    });
    renderDailyCard();

    await waitFor(() => {
      expect(screen.getByTestId('daily-card-flame-row').getAttribute('data-flame-state')).toBe(
        'outline',
      );
    });
    expect(screen.getByTestId('daily-card-streak-count').textContent).toBe('6');
    expect(screen.getByTestId('daily-card-freeze-icon')).toBeTruthy();

    await getDailyStorage().save({
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 7,
      bestStreak: 7,
      lastCompletedDate: '2026-12-08',
      freezes: 1,
      history: {
        '2026-12-08': {
          puzzleId: 'daily-002',
          stars: 3,
          moves: 2,
          attemptsToWin: 1,
          completedAtMs: Date.UTC(2026, 11, 8, 18, 0, 0),
        },
      },
    });
    renderDailyCard();

    await waitFor(() => {
      expect(
        screen.getAllByTestId('daily-card-flame-row')[1]?.getAttribute('data-flame-state'),
      ).toBe('lit');
    });
  });

  it('shows streak-saved bubble and melt flake when opening map after 1 missed day with 1 freeze', async () => {
    await getDailyStorage().save({
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 7,
      bestStreak: 7,
      lastCompletedDate: '2026-12-06',
      freezes: 1,
    });

    renderDailyCard();

    await waitFor(() => {
      expect(screen.getByTestId('daily-streak-saved-bubble').textContent).toContain('Série sauvée');
    });
    expect(screen.getByTestId('daily-freeze-melt-flake')).toBeTruthy();
    expect(screen.getByTestId('daily-card-streak-count').textContent).toBe('7');
  });
});
