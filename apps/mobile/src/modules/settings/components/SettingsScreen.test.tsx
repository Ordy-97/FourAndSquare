import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { Capacitor } from '@capacitor/core';
import { APP_VERSION } from '../../../shared/config/index.js';
import { i18n } from '../../../shared/i18n/index.js';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsScreen } from './SettingsScreen.js';

function renderSettings() {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <SettingsScreen />
      </MemoryRouter>
    </I18nextProvider>,
  );
}

describe('SettingsScreen Component', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all settings sections and version info', () => {
    renderSettings();

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent).toContain('Paramètres');
    expect(screen.getByTestId('settings-sound-switch')).toBeDefined();
    expect(screen.getByTestId('settings-haptics-switch')).toBeDefined();
    expect(screen.getByTestId('settings-theme-system')).toBeDefined();
    expect(screen.getByTestId('settings-theme-light')).toBeDefined();
    expect(screen.getByTestId('settings-theme-dark')).toBeDefined();
    expect(screen.getByTestId('settings-lang-fr')).toBeDefined();
    expect(screen.getByTestId('settings-lang-en')).toBeDefined();
    expect(screen.getByTestId('settings-colorblind-switch')).toBeDefined();
    expect(screen.getByTestId('settings-reducemotion-switch')).toBeDefined();
    expect(screen.getByTestId('settings-reset-tour-button')).toBeDefined();
    expect(screen.getByTestId('settings-invite-friend-btn')).toBeDefined();
    expect(screen.getByText(/Application & Installation/i)).toBeDefined();
    expect(screen.getByText(`v${APP_VERSION}`)).toBeDefined();
    expect(screen.queryByText('100% Hors-ligne')).toBeNull();
  });

  it('triggers walkthrough reset when clicking reset button', async () => {
    renderSettings();

    const resetBtn = screen.getByTestId('settings-reset-tour-button');
    fireEvent.click(resetBtn);

    const alert = await screen.findByTestId('settings-reset-success-alert', {}, { timeout: 4000 });
    expect(alert).not.toBeNull();
  });

  it('switches themeMode when clicking appearance buttons', () => {
    renderSettings();

    fireEvent.click(screen.getByTestId('settings-theme-dark'));
    expect(useSettingsStore.getState().themeMode).toBe('dark');

    fireEvent.click(screen.getByTestId('settings-theme-light'));
    expect(useSettingsStore.getState().themeMode).toBe('light');

    fireEvent.click(screen.getByTestId('settings-theme-system'));
    expect(useSettingsStore.getState().themeMode).toBe('system');
  });

  it('hides PWA install section when running natively in Capacitor', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    renderSettings();
    expect(screen.queryByText(/Application & Installation/i)).toBeNull();
  });
});
