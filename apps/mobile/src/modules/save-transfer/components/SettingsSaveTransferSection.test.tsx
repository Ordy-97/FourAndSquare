import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import { SettingsSaveTransferSection } from './SettingsSaveTransferSection.js';

function setOnline(online: boolean): void {
  Object.defineProperty(globalThis.navigator, 'onLine', {
    value: online,
    configurable: true,
    writable: true,
  });
}

function renderSection() {
  return render(
    <I18nextProvider i18n={i18n}>
      <SettingsSaveTransferSection />
    </I18nextProvider>,
  );
}

describe('SettingsSaveTransferSection', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
    useSaveTransferStore.getState().resetForTests();
    setOnline(true);
  });

  afterEach(() => {
    setOnline(true);
    useSaveTransferStore.getState().resetForTests();
  });

  it('shows service unavailable message when network_error occurs while online', () => {
    useSaveTransferStore.getState().setGenerateError('network_error');
    renderSection();
    expect(screen.getByTestId('settings-transfer-error').textContent).toContain(
      'momentanément indisponible',
    );
  });

  it('shows offline message when network_error occurs while offline', () => {
    setOnline(false);
    useSaveTransferStore.getState().setGenerateError('network_error');
    renderSection();
    expect(screen.getByTestId('settings-transfer-error').textContent).toContain('hors-ligne');
  });

  it('shows specific messages for rate_limited and payload_too_large', () => {
    useSaveTransferStore.getState().setGenerateError('rate_limited');
    const view = renderSection();
    expect(screen.getByTestId('settings-transfer-error').textContent).toContain('Trop de codes');

    useSaveTransferStore.getState().setGenerateError('payload_too_large');
    view.rerender(
      <I18nextProvider i18n={i18n}>
        <SettingsSaveTransferSection />
      </I18nextProvider>,
    );
    expect(screen.getByTestId('settings-transfer-error').textContent).toContain('trop volumineuse');
  });
});
