import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { SettingsNotificationsSection } from './SettingsNotificationsSection.js';
import * as pushHook from '../../../hooks/usePushNotifications.js';

function baseMock(overrides: Partial<pushHook.UsePushNotificationsResult> = {}) {
  return {
    isSupported: true,
    isSubscribed: false,
    isStandalone: false,
    needsIosInstall: false,
    permission: 'default' as const,
    preferredHour: 17,
    loading: false,
    errorReason: null,
    requestPermission: vi.fn().mockResolvedValue(true),
    unsubscribe: vi.fn().mockResolvedValue(true),
    updatePreferredHour: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('SettingsNotificationsSection Component', () => {
  it('renders unsupported message when push is not supported', () => {
    vi.spyOn(pushHook, 'usePushNotifications').mockReturnValue(baseMock({ isSupported: false }));
    render(
      <I18nextProvider i18n={i18n}>
        <SettingsNotificationsSection />
      </I18nextProvider>,
    );
    expect(screen.getByTestId('settings-notifications-section')).toBeDefined();
    expect(screen.getByText('Non supporté sur ce navigateur')).toBeDefined();
  });

  it('triggers requestPermission and lets user change preferred reminder hour', () => {
    const mock = baseMock();
    vi.spyOn(pushHook, 'usePushNotifications').mockReturnValue(mock);
    render(
      <I18nextProvider i18n={i18n}>
        <SettingsNotificationsSection />
      </I18nextProvider>,
    );

    fireEvent.click(screen.getByTestId('enable-push-notifications-btn'));
    expect(mock.requestPermission).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('reminder-hour-19'));
    expect(mock.updatePreferredHour).toHaveBeenCalledWith(19);
  });

  it('renders active badge and disable button when subscribed', () => {
    const mock = baseMock({ isSubscribed: true, permission: 'granted' });
    vi.spyOn(pushHook, 'usePushNotifications').mockReturnValue(mock);
    render(
      <I18nextProvider i18n={i18n}>
        <SettingsNotificationsSection />
      </I18nextProvider>,
    );

    expect(screen.getByText('Rappels activés')).toBeDefined();
    fireEvent.click(screen.getByText('Désactiver'));
    expect(mock.unsubscribe).toHaveBeenCalled();
  });
});
