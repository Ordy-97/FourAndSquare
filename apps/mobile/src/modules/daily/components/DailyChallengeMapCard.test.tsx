import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { i18n } from '../../../shared/i18n/index.js';
import { setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import { resetDailyClock, setDailyClock } from '../services/dailyClock.js';
import { getDailyStorage, setDailyStoragePort } from '../storage/dailyStorage.js';
import { DailyChallengeMapCard } from './DailyChallengeMapCard.js';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => ({
  ...(await vi.importActual('react-router')),
  useNavigate: () => mockNavigate,
}));

function renderCard(hidden = false) {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <DailyChallengeMapCard hidden={hidden} />
      </MemoryRouter>
    </I18nextProvider>,
  );
}

describe('DailyChallengeMapCard', () => {
  beforeEach(async () => {
    mockNavigate.mockReset();
    setEconomyStoragePort(createMemoryStorage());
    setDailyStoragePort(createMemoryStorage());
    setDailyClock({ now: () => Date.UTC(2026, 11, 28, 19, 0, 0) });
    await useEconomyStore.getState().reset();
  });

  afterEach(() => {
    resetDailyClock();
    vi.restoreAllMocks();
  });

  it('renders locked state before level 3 is completed', () => {
    renderCard();
    const card = screen.getByTestId('daily-challenge-map-card');
    expect(card.getAttribute('data-state')).toBe('locked');
    expect(card.getAttribute('aria-label')).toContain('niveau 3');
    expect((card as HTMLButtonElement).disabled).toBe(true);
  });

  it('renders New state with family label & discovery badge after level 3 and navigates to /daily', async () => {
    await useEconomyStore.getState().recordVictory(3, 3);
    renderCard();
    const card = screen.getByTestId('daily-challenge-map-card');
    expect(card.getAttribute('data-state')).toBe('new');
    expect(screen.getByTestId('daily-card-new-badge')).toBeDefined();
    await waitFor(() => {
      expect(screen.getByTestId('daily-card-family')).toBeDefined();
    });
    expect(screen.getByTestId('daily-card-discovery-badge')).toBeDefined();

    fireEvent.click(card);
    expect(mockNavigate).toHaveBeenCalledWith('/daily');
  });

  it('renders solved state with stars and UTC countdown after completing today', async () => {
    await useEconomyStore.getState().recordVictory(3, 3);
    await getDailyStorage().save({
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 2,
      bestStreak: 2,
      lastCompletedDate: '2026-12-28',
      history: {
        '2026-12-28': {
          puzzleId: 'd2-001',
          stars: 3,
          moves: 4,
          attemptsToWin: 1,
          completedAtMs: Date.UTC(2026, 11, 28, 18, 0, 0),
        },
      },
    });

    renderCard();
    await waitFor(() => {
      expect(screen.getByTestId('daily-challenge-map-card').getAttribute('data-state')).toBe(
        'solved',
      );
    });
    expect(screen.getByText(/Dans 5 h/i)).toBeDefined();
  });

  it('hides when a level modal is open', () => {
    renderCard(true);
    expect(screen.queryByTestId('daily-challenge-map-card')).toBeNull();
  });
});
