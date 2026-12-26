import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { analyticsService } from '../../../services/analyticsService.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { resetAdsPort, setAdsPortForTest } from '../services/resolveAdsPort.js';
import { resetAdsClockPort, resetAdsStoragePort } from '../storage/adsStorage.js';
import { useAdsStore } from '../store/adsStore.js';
import {
  createMockAdsPort,
  renderRewardedButton,
  setupRewardedButtonTestEnv,
} from './RewardedAdButton.testHelpers.js';

describe('RewardedAdButton (labels & reward flow)', () => {
  beforeEach(setupRewardedButtonTestEnv);
  afterEach(() => {
    resetAdsPort();
    resetAdsStoragePort();
    resetAdsClockPort();
  });

  it('renders nothing when unavailable or before chapter 1 is completed', () => {
    const { container, unmount } = renderRewardedButton({ kind: 'life', levelId: 'level-6' });
    expect(container.firstChild).toBeNull();
    unmount();

    setAdsPortForTest(createMockAdsPort());
    useEconomyStore.setState({ completedLevels: { '5': { stars: 3 } } });
    expect(
      renderRewardedButton({ kind: 'life', levelId: 'level-6' }).container.firstChild,
    ).toBeNull();
  });

  it('renders explicit FR labels for all 4 kinds and emits ad_rewarded_offered once', () => {
    setAdsPortForTest(createMockAdsPort());
    const trackSpy = vi.spyOn(analyticsService, 'track');
    renderRewardedButton({ kind: 'life', levelId: 'level-7' });
    expect(screen.getByRole('button', { name: '+1 vie' })).toBeTruthy();
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_rewarded_offered',
      properties: { placement: 'no_lives', kind: 'life', levelId: 'level-7' },
    });
    renderRewardedButton({ kind: 'refundLife', resultId: 'def-1', levelId: 'level-7' });
    expect(screen.getByRole('button', { name: 'Récupère ta vie' })).toBeTruthy();
    renderRewardedButton({
      kind: 'doubleCoins',
      resultId: 'vic-1',
      levelId: 'level-7',
      victoryContext: { level: {}, stars: 3, isFirstClear: true, coinsEarned: 100 },
    });
    expect(screen.getByRole('button', { name: 'Pièces ×2' })).toBeTruthy();
    renderRewardedButton({ kind: 'doubleChest', chapterNumber: 1 });
    expect(screen.getByRole('button', { name: 'Coffre ×2' })).toBeTruthy();
  });

  it('prevents double tap, pauses/resumes audio, rewards, vibrates, and tracks events', async () => {
    let resolveAd!: (v: { rewarded: boolean }) => void;
    const showRewarded = vi.fn().mockImplementation(
      () =>
        new Promise<{ rewarded: boolean }>((r) => {
          resolveAd = r;
        }),
    );
    setAdsPortForTest(createMockAdsPort({ showRewarded }));
    const audio = getBoardAudio();
    const suspendSpy = vi.spyOn(audio, 'suspendForBackground');
    const resumeSpy = vi.spyOn(audio, 'resumeFromBackground');
    const muteSpy = vi.spyOn(audio, 'setMuted');
    const trackSpy = vi.spyOn(analyticsService, 'track');
    const onRewarded = vi.fn();

    renderRewardedButton({ kind: 'life', levelId: 'level-7', placement: 'no_lives', onRewarded });
    const btn = screen.getByTestId('rewarded-ad-button-life');
    fireEvent.click(btn);
    fireEvent.click(btn);
    await waitFor(() => expect(showRewarded).toHaveBeenCalledTimes(1));
    expect(btn.hasAttribute('disabled')).toBe(true);
    expect(suspendSpy).toHaveBeenCalledTimes(1);
    expect(muteSpy).toHaveBeenCalledWith(true);
    resolveAd({ rewarded: true });
    await waitFor(() => expect(onRewarded).toHaveBeenCalledTimes(1));
    expect(useEconomyStore.getState().lives).toBe(3);
    expect(useAdsStore.getState().adsState.dailyCounts.rewardedLives).toBe(1);
    expect(muteSpy).toHaveBeenLastCalledWith(false);
    expect(resumeSpy).toHaveBeenCalledTimes(1);
    expect(capacitorHapticsPort.getVibrations?.().some((v) => v.style === 'light')).toBe(true);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_rewarded_completed',
      properties: { placement: 'no_lives', kind: 'life', levelId: 'level-7' },
    });
  });
});
