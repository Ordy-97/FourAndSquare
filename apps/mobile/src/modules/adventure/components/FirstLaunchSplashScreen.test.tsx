import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import '../../../shared/i18n/index.js';
import { markStartupSplashShown, resetStartupSplashShown } from '../../../shared/startup/index.js';
import { FirstLaunchSplashScreen } from './FirstLaunchSplashScreen.js';
import * as tutorialStorage from '../storage/tutorialStorage.js';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => ({
  ...(await vi.importActual('react-router')),
  useNavigate: () => mockNavigate,
}));

function renderSplash() {
  render(
    <MemoryRouter>
      <FirstLaunchSplashScreen />
    </MemoryRouter>,
  );
}

function mockEmptyTutorial(firstLaunchDone = false) {
  vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
    firstLaunchDone,
    completedStepIds: [],
    seenIntroKeys: [],
    seenRuleVariants: [],
    shopIntroStage: 'none',
    hasPlayedOnlineMatch: false,
  });
}

describe('FirstLaunchSplashScreen', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    resetStartupSplashShown();
    vi.useFakeTimers();
    mockEmptyTutorial();
  });

  afterEach(() => {
    resetStartupSplashShown();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders clean splash screen without mascot, extra play button, or PWA install modal', async () => {
    renderSplash();
    expect(screen.getByTestId('first-launch-splash')).toBeTruthy();
    expect(screen.queryByTestId('welcome-mascot')).toBeNull();
    expect(screen.queryByTestId('welcome-play-button')).toBeNull();
    expect(screen.queryByTestId('pwa-install-modal')).toBeNull();
    expect(screen.getByText('FourAndSquare')).toBeTruthy();
  });

  it('advances to level 1 and marks first launch done on click without showing PWA modal', async () => {
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    renderSplash();
    fireEvent.click(screen.getByTestId('first-launch-splash'));
    expect(markDoneSpy).toHaveBeenCalled();
    expect(screen.queryByTestId('pwa-install-modal')).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('auto-advances to level 1 after 2500ms without showing PWA modal', async () => {
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    renderSplash();
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });
    expect(markDoneSpy).toHaveBeenCalled();
    expect(screen.queryByTestId('pwa-install-modal')).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('redirects to / immediately if first launch is already completed', async () => {
    mockEmptyTutorial(true);
    renderSplash();
    await act(async () => {
      await Promise.resolve();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
  });

  it('skips second 2500ms splash when startup splash already ran', async () => {
    markStartupSplashShown();
    renderSplash();
    await act(async () => {
      vi.advanceTimersByTime(10);
    });
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });
});
