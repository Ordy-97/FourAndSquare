// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { useAccountStore } from '../../account/index.js';
import { supabase } from '../../../services/supabaseClient.js';
import { DEFAULT_LEAGUE_LOCAL_DATA } from '../model/schema.js';
import { setLeagueStoragePort } from '../storage/leagueStorage.js';
import { setLeaguePortForTest, useLeagueStore } from '../store/leagueStore.js';
import { LeagueMapCard } from './LeagueMapCard.js';
import { LeagueScreen } from './LeagueScreen.js';

describe('LeagueScreen & LeagueMapCard — Rankings tabs & Daily leaderboard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    resetFeatureFlagOverrides();
    setLeaguePortForTest(null);
    useAccountStore.setState({ session: null });
  });

  it('renders LeagueMapCard concisely even before first league match', () => {
    setFeatureFlagOverride('league', true);
    useLeagueStore.setState({ data: DEFAULT_LEAGUE_LOCAL_DATA, isLoaded: true });
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<LeagueMapCard />} />
            <Route path="/league" element={<div data-testid="dest-league" />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    );
    expect(screen.getByTestId('league-access-card')).toBeDefined();
    fireEvent.click(screen.getByTestId('league-access-card'));
    expect(screen.getByTestId('dest-league')).toBeDefined();
  });

  it('shows unlinked notice with Daily CTA and switches to global Daily leaderboard', async () => {
    setFeatureFlagOverride('league', true);
    setFeatureFlagOverride('account', true);
    setLeagueStoragePort(createMemoryStorage());
    useAccountStore.setState({ session: null });
    useLeagueStore.setState({ data: DEFAULT_LEAGUE_LOCAL_DATA, isLoaded: true, hasError: false });

    vi.spyOn(supabase, 'rpc').mockResolvedValue({
      data: {
        date: '2026-12-18',
        totalCount: 2,
        entries: [
          {
            rank: 1,
            pseudo: 'BobOnline',
            avatarSeed: 'bob',
            attempts: 1,
            totalTimeMs: 25000,
            moves: 4,
            stars: 3,
            isMe: false,
          },
          {
            rank: 2,
            pseudo: null,
            avatarSeed: null,
            attempts: 2,
            totalTimeMs: 42000,
            moves: 5,
            stars: 2,
            isMe: true,
          },
        ],
        me: {
          rank: 2,
          pseudo: null,
          avatarSeed: null,
          attempts: 2,
          totalTimeMs: 42000,
          moves: 5,
          stars: 2,
          isMe: true,
        },
        signedIn: false,
        hasPseudo: false,
      },
      error: null,
      count: null,
      status: 200,
      statusText: 'OK',
      success: true,
    });

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/league']}>
          <LeagueScreen />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(screen.getByTestId('league-unlinked-state')).toBeDefined();
    fireEvent.click(screen.getByTestId('league-goto-daily-btn'));

    await waitFor(() => expect(screen.getByTestId('daily-leaderboard-list')).toBeDefined());
    expect(screen.getByTestId('daily-leaderboard-me-banner').textContent).toContain('#2 / 2');
    expect(screen.getByTestId('daily-lb-row-1').textContent).toContain('BobOnline');
    expect(screen.getByTestId('daily-lb-row-1').textContent).toContain('25 s');
    expect(screen.getByTestId('daily-leaderboard-signin-reminder')).toBeDefined();
  });
});
