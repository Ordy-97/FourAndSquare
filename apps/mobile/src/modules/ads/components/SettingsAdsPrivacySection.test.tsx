import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import type { AdsPort } from '../model/index.js';
import { resetAdsPort, setAdsPortForTest } from '../services/resolveAdsPort.js';
import { SettingsAdsPrivacySection } from './SettingsAdsPrivacySection.js';

function renderSection() {
  return render(
    <I18nextProvider i18n={i18n}>
      <SettingsAdsPrivacySection />
    </I18nextProvider>,
  );
}

describe('SettingsAdsPrivacySection', () => {
  afterEach(() => {
    resetAdsPort();
  });

  it('renders nothing when ads port is unavailable', () => {
    const { container } = renderSection();
    expect(container.firstChild).toBeNull();
  });

  it('shows row and invokes showPrivacyOptions when available', () => {
    const showPrivacyOptions = vi.fn().mockResolvedValue(undefined);
    const port: AdsPort = {
      isAvailable: () => true,
      prepareConsent: vi.fn(),
      canRequestAds: () => true,
      showPrivacyOptions,
      loadRewarded: vi.fn(),
      showRewarded: vi.fn(),
      loadInterstitial: vi.fn(),
      showInterstitial: vi.fn(),
      onPaidEvent: () => () => undefined,
    };
    setAdsPortForTest(port);

    renderSection();
    expect(screen.getByTestId('settings-ads-privacy-section')).toBeTruthy();
    fireEvent.click(screen.getByTestId('settings-ads-privacy-button'));
    expect(showPrivacyOptions).toHaveBeenCalledTimes(1);
  });
});
