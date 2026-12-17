// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { getCosmeticsService, setCosmeticsStoragePort } from '../index.js';
import { useCosmeticsStore } from '../store/cosmeticsStore.js';
import { ProfileScreen } from './ProfileScreen.js';

describe('ProfileScreen — Lot 9 cosmetics collection & equip', () => {
  beforeEach(() => {
    setCosmeticsStoragePort(createMemoryStorage());
    useCosmeticsStore.getState().reset();
  });

  afterEach(() => {
    useCosmeticsStore.getState().reset();
  });

  it('displays owned & locked rewards and lets the player equip/unequip frame and title', async () => {
    const svc = getCosmeticsService();
    await svc.grantCosmetic('frame_ch1_ink', 'sanctuary');
    await svc.grantCosmetic('title_ch1_watcher', 'sanctuary');

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/profile']}>
          <ProfileScreen />
        </MemoryRouter>
      </I18nextProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId('cosmetic-card-frame_ch1_ink').getAttribute('data-owned')).toBe(
        'true',
      ),
    );
    expect(screen.getByTestId('profile-rewards-count').textContent).toContain('2 /');

    fireEvent.click(screen.getByTestId('cosmetic-card-frame_ch1_ink'));
    await waitFor(() =>
      expect(screen.getByTestId('cosmetic-card-frame_ch1_ink').getAttribute('data-equipped')).toBe(
        'true',
      ),
    );

    fireEvent.click(screen.getByTestId('profile-tab-title'));
    await waitFor(() =>
      expect(screen.getByTestId('cosmetic-card-title_ch1_watcher').getAttribute('data-owned')).toBe(
        'true',
      ),
    );
    fireEvent.click(screen.getByTestId('cosmetic-card-title_ch1_watcher'));
    await waitFor(() => expect(screen.getByTestId('profile-equipped-title')).toBeDefined());
  });
});
