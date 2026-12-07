import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import '../../../shared/i18n/index.js';
import { markStartupSplashShown, resetStartupSplashShown } from '../../../shared/startup/index.js';
import { FirstLaunchSplashScreen } from './FirstLaunchSplashScreen.js';
import * as tutorialStorage from '../storage/tutorialStorage.js';
import * as pwaInstallHook from '../../../hooks/usePwaInstall.js';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => ({
  ...(await vi.importActual('react-router')),
  useNavigate: () => mockNavigate,
}));

function mockPwa(
  isInstallable: boolean,
  canPromptNative = false,
  triggerInstall = vi.fn(),
  dismissInstall = vi.fn(),
) {
  vi.spyOn(pwaInstallHook, 'usePwaInstall').mockReturnValue({
    isInstallable,
    canPromptNative,
    platform: 'desktop',
    triggerInstall,
    dismissInstall,
  });
}

function renderSplash() {
  render(
    <MemoryRouter>
      <FirstLaunchSplashScreen />
    </MemoryRouter>,
  );
}

function mockEmptyTutorial() {
  vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
    firstLaunchDone: false,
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

  it('renders clean splash screen without mascot or extra play button', async () => {
    renderSplash();
    expect(screen.getByTestId('first-launch-splash')).toBeTruthy();
    expect(screen.queryByTestId('welcome-mascot')).toBeNull();
    expect(screen.queryByTestId('welcome-play-button')).toBeNull();
    expect(screen.getByText('FourAndSquare')).toBeTruthy();
  });

  it('advances to level 1 and marks first launch done on click when not installable', async () => {
    mockPwa(false);
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    renderSplash();
    fireEvent.click(screen.getByTestId('first-launch-splash'));
    expect(markDoneSpy).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('auto-advances to level 1 after 2500ms when not installable', async () => {
    mockPwa(false);
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    renderSplash();
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });
    expect(markDoneSpy).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('shows PwaInstallModal after splash when isInstallable is true and triggers install', async () => {
    const triggerInstall = vi.fn().mockResolvedValue(undefined);
    mockPwa(true, true, triggerInstall);
    renderSplash();
    await act(async () => {
      vi.advanceTimersByTime(2500);
    });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByTestId('pwa-install-modal')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByTestId('pwa-install-submit'));
    });
    expect(triggerInstall).toHaveBeenCalledTimes(1);
  });

  it('shows PwaInstallModal immediately on click when isInstallable is true', async () => {
    mockPwa(true);
    renderSplash();
    fireEvent.click(screen.getByTestId('first-launch-splash'));
    expect(screen.getByTestId('pwa-install-modal')).toBeTruthy();
  });

  it('dismisses PwaInstallModal and advances to level 1 on dismiss click', async () => {
    const dismissInstall = vi.fn();
    mockPwa(true, false, vi.fn(), dismissInstall);
    renderSplash();
    fireEvent.click(screen.getByTestId('first-launch-splash'));
    fireEvent.click(screen.getByTestId('pwa-install-dismiss'));
    expect(dismissInstall).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('redirects to / immediately if first launch is already completed', async () => {
    vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
      firstLaunchDone: true,
      completedStepIds: [],
      seenIntroKeys: [],
      seenRuleVariants: [],
      shopIntroStage: 'none',
      hasPlayedOnlineMatch: false,
    });
    renderSplash();
    await act(async () => {
      await Promise.resolve();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
  });

  it('never shows PwaInstallModal or PwaInstallDialog when already in standalone mode', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: query === '(display-mode: standalone)',
          media: query,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    renderSplash();
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByTestId('pwa-install-modal')).toBeNull();
    expect(screen.queryByTestId('pwa-install-dialog')).toBeNull();
    expect(markDoneSpy).toHaveBeenCalled();
  });

  it('skips second 2500ms splash when startup splash already ran', async () => {
    mockPwa(false);
    markStartupSplashShown();
    renderSplash();
    await act(async () => {
      vi.advanceTimersByTime(10);
    });
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });
});
