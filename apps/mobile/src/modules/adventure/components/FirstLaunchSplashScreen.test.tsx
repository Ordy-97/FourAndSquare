import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { FirstLaunchSplashScreen } from './FirstLaunchSplashScreen.js';
import * as tutorialStorage from '../storage/tutorialStorage.js';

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
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders splash with logo and application title', async () => {
    vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
      firstLaunchDone: false,
      completedStepIds: [],
      seenIntroKeys: [],
    });

    render(
      <MemoryRouter>
        <FirstLaunchSplashScreen />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('first-launch-splash')).toBeTruthy();
    expect(screen.getByText('FourAndSquare')).toBeTruthy();
  });

  it('advances to level 1 and marks first launch done on click', async () => {
    vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
      firstLaunchDone: false,
      completedStepIds: [],
      seenIntroKeys: [],
    });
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

  it('auto-advances to level 1 after 2500ms', async () => {
    vi.spyOn(tutorialStorage, 'loadTutorialData').mockResolvedValue({
      firstLaunchDone: false,
      completedStepIds: [],
      seenIntroKeys: [],
    });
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
