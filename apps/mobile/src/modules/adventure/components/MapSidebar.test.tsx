import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import {
  resetFeatureFlagOverrides,
  setFeatureFlagOverrides,
} from '../../../shared/config/index.js';
import '../../../shared/i18n/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { DEFAULT_MOTIFS_DATA, useMotifsStore } from '../../motifs/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import { MapSidebar } from './MapSidebar.js';

describe('MapSidebar Component', () => {
  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('returns null when no real map shortcuts are active and rewards flag is off', () => {
    setFeatureFlagOverrides({ sanctuaries: false, rewards: false, cosmetics: false });
    useEconomyStore.setState({ isShopUnlocked: false });
    useMotifsStore.setState({ data: DEFAULT_MOTIFS_DATA });

    render(
      <MemoryRouter>
        <MapSidebar isShopUnlocked={false} />
      </MemoryRouter>,
    );
    expect(screen.queryByTestId('map-sidebar')).toBeNull();
    expect(screen.queryByTestId('map-rewards-button')).toBeNull();
  });

  it('renders Sanctuary shortcut with tier/surplus badge and keeps column unchanged when rewards flag is off', () => {
    setFeatureFlagOverrides({ sanctuaries: true, rewards: false });
    useSanctuaryStore.setState({
      isLoaded: true,
      progress: { 'chapter-1': { builtTiers: 4, stones: 3 } },
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <MapSidebar
                activeChapterId="chapter-1"
                activeChapterColorKey="chapter-3"
                isShopUnlocked
              />
            }
          />
          <Route path="/sanctuary/:id" element={<div data-testid="sanctuary-dest" />} />
        </Routes>
      </MemoryRouter>,
    );

    const btn = screen.getByTestId('map-sanctuary-button');
    expect(btn.getAttribute('data-chapter-color')).toBe('chapter-3');
    expect(btn.textContent).toContain('+3');
    expect(screen.getByTestId('map-shop-button')).toBeDefined();
    expect(screen.queryByTestId('map-rewards-button')).toBeNull();
    fireEvent.click(btn);
    expect(screen.getByTestId('sanctuary-dest')).toBeDefined();
  });

  it('renders player avatar for Profile & Collection and separate Rewards shortcut when flags are on', () => {
    setFeatureFlagOverrides({ sanctuaries: false, cosmetics: true, rewards: true });
    useEconomyStore.setState({ isShopUnlocked: false });
    useMotifsStore.setState({ data: DEFAULT_MOTIFS_DATA });

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<MapSidebar isShopUnlocked={false} />} />
          <Route path="/profile" element={<div data-testid="profile-dest" />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('map-sidebar-column')).toBeTruthy();
    expect(screen.getByTestId('map-rewards-button')).toBeTruthy();
    const profileBtn = screen.getByTestId('map-profile-button');
    expect(profileBtn.querySelector('img')).toBeTruthy();
    fireEvent.click(profileBtn);
    expect(screen.getByTestId('profile-dest')).toBeDefined();
  });
});
