import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { analyticsService } from '../../../services/analyticsService.js';
import { getBoardAudio } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { ADS_CONFIG } from '../config/adsConfig.js';
import { createDefaultAdsState } from '../model/index.js';
import { resetAdsPort, setAdsPortForTest } from '../services/resolveAdsPort.js';
import { resetAdsClockPort, resetAdsStoragePort } from '../storage/adsStorage.js';
import { useAdsStore } from '../store/adsStore.js';
import {
  ADS_TEST_NOW,
  createMockAdsPort,
  renderRewardedButton,
  setupRewardedButtonTestEnv,
} from './RewardedAdButton.testHelpers.js';

describe('RewardedAdButton (states & limits)', () => {
  beforeEach(setupRewardedButtonTestEnv);
  afterEach(() => {
    resetAdsPort();
    resetAdsStoragePort();
    resetAdsClockPort();
  });

  it('grants nothing, keeps quota, resumes audio, and shows message when closed early', async () => {
    setAdsPortForTest(
      createMockAdsPort({ showRewarded: vi.fn().mockResolvedValue({ rewarded: false }) }),
    );
    const resumeSpy = vi.spyOn(getBoardAudio(), 'resumeFromBackground');
    const trackSpy = vi.spyOn(analyticsService, 'track');
    const onRewarded = vi.fn();

    renderRewardedButton({ kind: 'life', levelId: 'level-7', onRewarded });
    fireEvent.click(screen.getByTestId('rewarded-ad-button-life'));

    await waitFor(() =>
      expect(screen.getByTestId('rewarded-ad-dismissed-message').textContent).toBe(
        'Regarde jusqu’au bout pour gagner la récompense',
      ),
    );
    expect(onRewarded).not.toHaveBeenCalled();
    expect(useEconomyStore.getState().lives).toBe(2);
    expect(useAdsStore.getState().adsState.dailyCounts.rewardedLives).toBe(0);
    expect(resumeSpy).toHaveBeenCalledTimes(1);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_rewarded_dismissed',
      properties: { placement: 'no_lives', kind: 'life', levelId: 'level-7' },
    });
  });

  it('shows disabled unavailable state and emits ad_rewarded_unavailable', () => {
    setAdsPortForTest(createMockAdsPort({ canRequestAds: () => false }));
    useAdsStore.setState({
      rewardedReady: false,
      rewardedUnavailable: true,
      consentState: { status: 'required', canRequestAds: false, privacyOptionsRequired: true },
    });
    const trackSpy = vi.spyOn(analyticsService, 'track');

    renderRewardedButton({ kind: 'life', levelId: 'level-7' });
    const btn = screen.getByTestId('rewarded-ad-button-life');
    expect(btn.hasAttribute('disabled')).toBe(true);
    expect(btn.textContent).toBe('Vidéo indisponible');
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_rewarded_unavailable',
      properties: { placement: 'no_lives', kind: 'life', levelId: 'level-7' },
    });
  });

  it('shows disabled daily limit state shared between life and refundLife', () => {
    setAdsPortForTest(createMockAdsPort());
    useAdsStore.setState({
      adsState: {
        ...createDefaultAdsState('2026-12-26'),
        unlockedAt: ADS_TEST_NOW - 1000,
        dailyCounts: {
          rewardedLives: ADS_CONFIG.rewarded.livesPerDay,
          rewardedDoubleCoins: 0,
          rewardedTotal: ADS_CONFIG.rewarded.livesPerDay,
          interstitials: 0,
        },
      },
    });

    renderRewardedButton({ kind: 'life' });
    renderRewardedButton({ kind: 'refundLife', resultId: 'def-cap' });

    expect(screen.getByTestId('rewarded-ad-button-life').textContent).toBe('Reviens demain');
    expect(screen.getByTestId('rewarded-ad-button-refundLife').textContent).toBe('Reviens demain');
    expect(screen.getByTestId('rewarded-ad-button-life').hasAttribute('disabled')).toBe(true);
    expect(screen.getByTestId('rewarded-ad-button-refundLife').hasAttribute('disabled')).toBe(true);
  });

  it('hides button when reward was already claimed for resultId or chapterNumber', () => {
    setAdsPortForTest(createMockAdsPort());
    useEconomyStore.setState({
      adRewardsClaimed: {
        defeatLifeRefundIds: ['def-used'],
        doubledVictoryIds: ['vic-used'],
        doubledChestChapters: [2],
      },
    });

    expect(
      renderRewardedButton({ kind: 'refundLife', resultId: 'def-used' }).container.firstChild,
    ).toBeNull();
    expect(
      renderRewardedButton({
        kind: 'doubleCoins',
        resultId: 'vic-used',
        victoryContext: { level: {}, stars: 3, isFirstClear: true, coinsEarned: 100 },
      }).container.firstChild,
    ).toBeNull();
    expect(
      renderRewardedButton({ kind: 'doubleChest', chapterNumber: 2 }).container.firstChild,
    ).toBeNull();
  });
});
