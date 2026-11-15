import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { SettingsNotificationsSection } from './SettingsNotificationsSection.js';
import * as pushHook from '../../../hooks/usePushNotifications.js';

describe('SettingsNotificationsSection Component', () => {
  it('renders unsupported message when push is not supported', () => {
    vi.spyOn(pushHook, 'usePushNotifications').mockReturnValue({
      isSupported: false,
      isSubscribed: false,
      permission: 'default',
      loading: false,
      requestPermission: vi.fn(),
      unsubscribe: vi.fn(),
    });

    render(
      <I18nextProvider i18n={i18n}>
        <SettingsNotificationsSection />
      </I18nextProvider>,
    );

    expect(screen.getByTestId('settings-notifications-section')).toBeDefined();
    expect(screen.getByText('Non supporté sur ce navigateur')).toBeDefined();
  });

  it('renders enable button and triggers requestPermission when not subscribed', () => {
    const requestPermissionMock = vi.fn().mockResolvedValue(true);
    vi.spyOn(pushHook, 'usePushNotifications').mockReturnValue({
      isSupported: true,
      isSubscribed: false,
      permission: 'default',
      loading: false,
      requestPermission: requestPermissionMock,
      unsubscribe: vi.fn(),
    });

    render(
      <I18nextProvider i18n={i18n}>
        <SettingsNotificationsSection />
      </I18nextProvider>,
    );

    const btn = screen.getByTestId('enable-push-notifications-btn');
    expect(btn).toBeDefined();
    fireEvent.click(btn);
    expect(requestPermissionMock).toHaveBeenCalled();
  });

  it('renders active badge and disable button when subscribed', () => {
    const unsubscribeMock = vi.fn().mockResolvedValue(true);
    vi.spyOn(pushHook, 'usePushNotifications').mockReturnValue({
      isSupported: true,
      isSubscribed: true,
      permission: 'granted',
      loading: false,
      requestPermission: vi.fn(),
      unsubscribe: unsubscribeMock,
    });

    render(
      <I18nextProvider i18n={i18n}>
        <SettingsNotificationsSection />
      </I18nextProvider>,
    );

    expect(screen.getByText('Rappels activés')).toBeDefined();
    const disableBtn = screen.getByText('Désactiver');
    expect(disableBtn).toBeDefined();
    fireEvent.click(disableBtn);
    expect(unsubscribeMock).toHaveBeenCalled();
  });
});
