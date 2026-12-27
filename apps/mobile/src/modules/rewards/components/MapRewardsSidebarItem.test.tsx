import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import '../../../shared/i18n/index.js';
import { MINUTE_MS } from '../config/index.js';
import { DEFAULT_REWARDS_DATA } from '../model/index.js';
import { resetRewardsPorts, setRewardsClock } from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { MapRewardsSidebarItem } from './MapRewardsSidebarItem.js';

describe('MapRewardsSidebarItem', () => {
  const now = new Date(2026, 11, 22, 12, 0, 0, 0).getTime();

  beforeEach(() => {
    setRewardsClock({ now: () => now });
    setFeatureFlagOverride('rewards', true);
    useRewardsStore.setState({ ...DEFAULT_REWARDS_DATA, isLoaded: true });
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetRewardsPorts();
  });

  it('returns null when rewards flag is disabled', () => {
    setFeatureFlagOverride('rewards', false);
    render(
      <MemoryRouter>
        <MapRewardsSidebarItem />
      </MemoryRouter>,
    );
    expect(screen.queryByTestId('map-rewards-button')).toBeNull();
  });

  it('renders ready state with badge when daily gift or chest is ready', () => {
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
    render(
      <MemoryRouter>
        <MapRewardsSidebarItem />
      </MemoryRouter>,
    );
    const btn = screen.getByTestId('map-rewards-button');
    expect(btn.getAttribute('data-rewards-state')).toBe('ready');
    expect(screen.getByTestId('map-rewards-badge').textContent).toBe('2');
  });

  it('renders waiting and empty states cleanly when daily gift is already claimed', () => {
    useRewardsStore.setState({
      ...DEFAULT_REWARDS_DATA,
      isLoaded: true,
      dailyGift: {
        nextDayIndex: 2,
        lastClaimDayKey: '2026-12-22',
        lastClaimedDayIndex: 1,
        lastClaimedDoubled: false,
      },
      chests: {
        ...DEFAULT_REWARDS_DATA.chests,
        slots: [
          {
            id: 'c1',
            kind: 'argent',
            source: 'adventure',
            sourceId: 's1',
            earnedAt: now,
            startedAt: now,
            durationMs: 42 * MINUTE_MS,
            readyAt: null,
          },
        ],
      },
    });
    const { rerender } = render(
      <MemoryRouter>
        <MapRewardsSidebarItem />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('map-rewards-button').getAttribute('data-rewards-state')).toBe(
      'waiting',
    );
    expect(screen.getByTestId('map-rewards-button').textContent).toContain('42 min');

    useRewardsStore.setState({ chests: DEFAULT_REWARDS_DATA.chests });
    rerender(
      <MemoryRouter>
        <MapRewardsSidebarItem />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('map-rewards-button').getAttribute('data-rewards-state')).toBe(
      'empty',
    );
    expect(screen.getByTestId('map-rewards-button').textContent).toContain('Coffres');
  });
});
