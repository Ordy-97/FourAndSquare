// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import type { LeagueMemberEntry } from '../model/schema.js';
import { LeagueLeaderboardList } from './LeagueLeaderboardList.js';

function makeMembers(count: number): LeagueMemberEntry[] {
  return Array.from({ length: count }, (_, idx) => ({
    playerId: `p-${idx + 1}`,
    pseudo: `Player ${idx + 1}`,
    avatarSeed: `seed-${idx + 1}`,
    equippedCosmetics: idx === 0 ? { frame: 'frame_league_segment' } : {},
    points: 200 - idx * 5,
    rank: idx + 1,
  }));
}

describe('LeagueLeaderboardList — accessibility & zones', () => {
  it('renders promotion and relegation zones with colorblind arrow icons', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <LeagueLeaderboardList
          members={makeMembers(10)}
          division="segment"
          currentPlayerId="p-3"
          showZones
        />
      </I18nextProvider>,
    );

    expect(screen.getByTestId('league-row-1').getAttribute('data-zone')).toBe('promotion');
    expect(screen.getByTestId('league-row-6').getAttribute('data-zone')).toBe('safe');
    expect(screen.getByTestId('league-row-9').getAttribute('data-zone')).toBe('relegation');
    expect(screen.getByTestId('league-row-3').getAttribute('data-self')).toBe('true');
    expect(screen.getAllByTestId('league-zone-arrow-up')).toHaveLength(5);
    expect(screen.getAllByTestId('league-zone-arrow-down')).toHaveLength(3);
  });
});
