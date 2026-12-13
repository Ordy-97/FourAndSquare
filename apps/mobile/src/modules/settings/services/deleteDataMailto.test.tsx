import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { Capacitor } from '@capacitor/core';
import { MemoryRouter } from 'react-router';
import { i18n } from '../../../shared/i18n/index.js';
import { DEVICE_ID_STORAGE_KEY } from '../../../shared/device/index.js';
import { ARENA_STORAGE_KEY } from '../../arena/index.js';
import {
  buildDeleteDataMailto,
  loadDeleteDataIdentity,
  resolvePrivacyPolicyHref,
} from './deleteDataMailto.js';
import { SettingsAboutSection } from '../components/SettingsAboutSection.js';

describe('deleteDataMailto & SettingsAboutSection', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds a properly encoded mailto link', () => {
    const url = buildDeleteDataMailto({
      email: 'don6ordy@gmail.com',
      subject: 'FourAndSquare - suppression de mes données',
      body: 'device_id : abc\nID profil Arène : 123\nPseudo Arène : Bob',
    });
    expect(url.startsWith('mailto:don6ordy@gmail.com?subject=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('device_id : abc');
    expect(decodeURIComponent(url)).toContain('ID profil Arène : 123');
    expect(decodeURIComponent(url)).toContain('Pseudo Arène : Bob');
  });

  it('resolves /privacy.html on web and absolute domain URL on native', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    expect(resolvePrivacyPolicyHref()).toBe('/privacy.html');
    expect(resolvePrivacyPolicyHref('en')).toBe('/privacy-en.html');
    expect(resolvePrivacyPolicyHref('en-US')).toBe('/privacy-en.html');
    expect(resolvePrivacyPolicyHref('fr')).toBe('/privacy.html');

    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    expect(resolvePrivacyPolicyHref()).toBe('https://fourandsquare.fr/privacy.html');
    expect(resolvePrivacyPolicyHref('en')).toBe('https://fourandsquare.fr/privacy-en.html');
  });

  it('loads device_id and Arena profile from storage without creating a missing device_id', async () => {
    expect(await loadDeleteDataIdentity()).toEqual({
      deviceId: null,
      playerId: null,
      pseudo: null,
    });
    expect(window.localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBeNull();

    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, 'dev-uuid-42');
    window.localStorage.setItem(
      `CapacitorStorage.${ARENA_STORAGE_KEY}`,
      JSON.stringify({
        version: 1,
        data: {
          sessionToken: 'tok',
          playerId: 'arena-uuid-99',
          pseudo: 'Alex',
          avatarSeed: 'astra',
          activeRoomCode: null,
          mutedOpponent: false,
        },
      }),
    );

    expect(await loadDeleteDataIdentity()).toEqual({
      deviceId: 'dev-uuid-42',
      playerId: 'arena-uuid-99',
      pseudo: 'Alex',
    });
  });

  it('renders /privacy.html link and prefilled delete-data mailto link in SettingsAboutSection', async () => {
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, 'dev-777');
    window.localStorage.setItem(
      `CapacitorStorage.${ARENA_STORAGE_KEY}`,
      JSON.stringify({
        version: 1,
        data: {
          sessionToken: 'tok',
          playerId: 'player-888',
          pseudo: 'Nora',
          avatarSeed: 'astra',
          activeRoomCode: null,
          mutedOpponent: false,
        },
      }),
    );

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <SettingsAboutSection />
        </MemoryRouter>
      </I18nextProvider>,
    );

    const privacyLink = screen.getByTestId('settings-privacy-link');
    expect(privacyLink.getAttribute('href')).toBe('/privacy.html');

    const deleteLink = screen.getByTestId('settings-delete-data-link');
    await waitFor(() => {
      const href = deleteLink.getAttribute('href') ?? '';
      expect(href).toContain('mailto:don6ordy@gmail.com');
      const decoded = decodeURIComponent(href);
      expect(decoded).toContain('dev-777');
      expect(decoded).toContain('player-888');
      expect(decoded).toContain('Nora');
    });
  });
});
