import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import {
  resetSaveTransferPort,
  setSaveTransferPort,
  type SaveTransferPort,
} from '../services/index.js';
import { DomainMigrationBanner } from './DomainMigrationBanner.js';

describe('DomainMigrationBanner', () => {
  beforeEach(() => {
    localStorage.clear();
    void i18n.changeLanguage('fr');
  });

  afterEach(() => {
    resetSaveTransferPort();
    vi.restoreAllMocks();
  });

  it('stays hidden on fourandsquare.fr', () => {
    vi.stubGlobal('location', { ...window.location, hostname: 'fourandsquare.fr' });
    render(
      <I18nextProvider i18n={i18n}>
        <DomainMigrationBanner />
      </I18nextProvider>,
    );
    expect(screen.queryByTestId('domain-migration-banner')).toBeNull();
    vi.unstubAllGlobals();
  });

  it('shows on four-and-square.vercel.app, generates code, and offers direct link to fourandsquare.fr', async () => {
    vi.stubGlobal('location', { ...window.location, hostname: 'four-and-square.vercel.app' });
    const fakePort: SaveTransferPort = {
      createTransfer: vi.fn().mockResolvedValue({
        code: 'K7M2QX',
        expiresAt: '2026-12-10T00:00:00.000Z',
      }),
      redeemTransfer: vi.fn(),
    };
    setSaveTransferPort(fakePort);

    render(
      <I18nextProvider i18n={i18n}>
        <DomainMigrationBanner />
      </I18nextProvider>,
    );

    expect(screen.getByTestId('domain-migration-banner')).toBeDefined();
    fireEvent.click(screen.getByTestId('domain-migration-generate'));

    const openLink = await screen.findByTestId('domain-migration-open-link');
    await waitFor(() => {
      expect(openLink.getAttribute('href')).toBe('https://fourandsquare.fr/?restore=K7M2QX');
    });

    fireEvent.click(screen.getByTestId('domain-migration-dismiss'));
    expect(screen.queryByTestId('domain-migration-banner')).toBeNull();
    vi.unstubAllGlobals();
  });
});
