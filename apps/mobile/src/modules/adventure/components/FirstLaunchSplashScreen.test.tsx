import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { FirstLaunchSplashScreen } from './FirstLaunchSplashScreen.js';
import * as tutorialStorage from '../storage/tutorialStorage.js';
import * as pwaInstallHook from '../../../hooks/usePwaInstall.js';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('FirstLaunchSplashScreen', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.useFakeTimers();
    vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
      firstLaunchDone: false,
      completedStepIds: [],
      seenIntroKeys: [],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders splash with logo and application title', async () => {
    render(
      <MemoryRouter>
        <FirstLaunchSplashScreen />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('first-launch-splash')).toBeTruthy();
    expect(screen.getByText('FourAndSquare')).toBeTruthy();
  });

  it('advances to level 1 and marks first launch done on click when not installable', async () => {
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    render(
      <MemoryRouter>
        <FirstLaunchSplashScreen />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('first-launch-splash'));
    expect(markDoneSpy).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('auto-advances to level 1 after 2500ms when not installable', async () => {
    const markDoneSpy = vi.spyOn(tutorialStorage, 'markFirstLaunchDone').mockResolvedValue();
    render(
      <MemoryRouter>
        <FirstLaunchSplashScreen />
      </MemoryRouter>,
    );
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });
    expect(markDoneSpy).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/adventure/play/level-1', { replace: true });
  });

  it('shows PwaInstallModal after splash when isInstallable is true', async () => {
    const triggerInstall = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(pwaInstallHook, 'usePwaInstall').mockReturnValue({
      isInstallable: true,
      triggerInstall,
      dismissInstall: vi.fn(),
    });
    render(
      <MemoryRouter>
        <FirstLaunchSplashScreen />
      </MemoryRouter>,
    );
    await act(async () => {
      vi.advanceTimersByTime(2500);
    });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByTestId('pwa-install-modal')).toBeTruthy();
    fireEvent.click(screen.getByTestId('pwa-install-submit'));
    expect(triggerInstall).toHaveBeenCalledTimes(1);
  });

  it('redirects to / immediately if first launch is already completed', async () => {
    vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
      firstLaunchDone: true,
      completedStepIds: [],
      seenIntroKeys: [],
    });
    render(
      <MemoryRouter>
        <FirstLaunchSplashScreen />
      </MemoryRouter>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
  });
});
