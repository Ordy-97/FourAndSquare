import { vi } from 'vitest';
import { render, type RenderResult } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { defaultEconomyData, setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { createDefaultAdsState, type AdsPort } from '../model/index.js';
import { setAdsClockPort, setAdsStoragePort } from '../storage/adsStorage.js';
import { useAdsStore } from '../store/adsStore.js';
import { RewardedAdButton, type RewardedAdButtonProps } from './RewardedAdButton.js';

export const ADS_TEST_NOW = new Date(2026, 11, 26, 12, 0, 0).getTime();

const testTheme = createTheme();

export function createMockAdsPort(overrides?: Partial<AdsPort>): AdsPort {
  return {
    isAvailable: () => true,
    prepareConsent: vi.fn().mockResolvedValue({
      status: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: false,
      formShown: false,
    }),
    canRequestAds: () => true,
    showPrivacyOptions: vi.fn().mockResolvedValue(undefined),
    loadRewarded: vi.fn().mockResolvedValue(true),
    showRewarded: vi.fn().mockResolvedValue({ rewarded: true }),
    loadInterstitial: vi.fn().mockResolvedValue(true),
    showInterstitial: vi.fn().mockResolvedValue({ shown: true }),
    onPaidEvent: () => () => undefined,
    ...overrides,
  };
}

export function renderRewardedButton(props: RewardedAdButtonProps): RenderResult {
  return render(
    <ThemeProvider theme={testTheme}>
      <I18nextProvider i18n={i18n}>
        <RewardedAdButton {...props} />
      </I18nextProvider>
    </ThemeProvider>,
  );
}

export async function setupRewardedButtonTestEnv(): Promise<void> {
  vi.restoreAllMocks();
  await i18n.changeLanguage('fr');
  setAdsStoragePort(createMemoryStorage());
  setEconomyStoragePort(createMemoryStorage());
  setAdsClockPort({ now: () => ADS_TEST_NOW });
  await useAdsStore.getState().reset();
  useAdsStore.setState({
    isLoaded: true,
    adsState: { ...createDefaultAdsState('2026-12-26'), unlockedAt: ADS_TEST_NOW - 1000 },
    consentState: { status: 'obtained', canRequestAds: true, privacyOptionsRequired: false },
    rewardedReady: true,
    rewardedLoading: false,
    rewardedShowing: false,
    rewardedUnavailable: false,
  });
  useEconomyStore.setState({
    ...defaultEconomyData,
    isLoaded: true,
    coins: 100,
    lives: 2,
    completedLevels: { '6': { stars: 2 } },
    adRewardsClaimed: {
      defeatLifeRefundIds: [],
      doubledVictoryIds: [],
      doubledChestChapters: [],
    },
  });
  capacitorHapticsPort.clearVibrations?.();
}
