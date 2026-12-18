import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import { StickyTopBar } from '../../../app/router/StickyTopBar.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { i18n } from '../../../shared/i18n/index.js';
import { setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import { resetDailyClock, setDailyClock } from '../services/dailyClock.js';
import { getDailyStorage, setDailyStoragePort } from '../storage/dailyStorage.js';

function renderHeader(initialPath = '/') {
  return render(
    <ThemeProvider theme={theme}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[initialPath]}>
          <StickyTopBar />
          <Routes>
            <Route path="/" element={<div data-testid="map-stub" />} />
            <Route path="/daily" element={<div data-testid="daily-stub" />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    </ThemeProvider>,
  );
}

describe('StickyTopBar — Duolingo streak header & dropdown page', () => {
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
  });

  it('unrolls the Duolingo-style streak page when clicking the header flame pill and navigates to /daily', async () => {
    await getDailyStorage().save({
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 5,
      bestStreak: 8,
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

    renderHeader('/');

    const btn = await screen.findByTestId('header-streak-button');
    await waitFor(() => {
      expect(btn.getAttribute('data-flame-state')).toBe('lit');
      expect(btn.getAttribute('data-streak')).toBe('5');
    });
    expect(screen.getByTestId('header-streak-freeze-dot')).toBeTruthy();

    fireEvent.click(btn);
    const panel = await screen.findByTestId('daily-streak-dropdown-page');
    expect(panel).toBeTruthy();
    expect(screen.getByTestId('streak-page-count').textContent).toContain('5 jours');
    expect(screen.getByTestId('streak-freezes-count').textContent).toContain('1 / 2');
    expect(screen.getByTestId('streak-day-1').getAttribute('data-day-status')).toBe('done');

    fireEvent.click(screen.getByTestId('streak-page-cta'));
    await waitFor(() => {
      expect(screen.getByTestId('daily-stub')).toBeTruthy();
    });
  });

  it('collapses smoothly via collapse button and hides button when dailyPlus flag is false', async () => {
    setFeatureFlagOverride('dailyPlus', false);
    const first = renderHeader('/');
    expect(screen.queryByTestId('header-streak-button')).toBeNull();
    first.unmount();

    setFeatureFlagOverride('dailyPlus', true);
    renderHeader('/');
    fireEvent.click(await screen.findByTestId('header-streak-button'));
    expect(await screen.findByTestId('daily-streak-dropdown-page')).toBeTruthy();

    fireEvent.click(screen.getByTestId('streak-page-collapse'));
    await waitFor(() => {
      expect(screen.queryByTestId('daily-streak-dropdown-page')).toBeNull();
    });
  });
});
