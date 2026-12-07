import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import {
  STARTUP_SPLASH_DURATION_MS,
  hasStartupSplashShown,
  resetStartupSplashShown,
} from '../../shared/startup/index.js';
import { AppStartupSplashGate } from './AppStartupSplashGate.js';

describe('AppStartupSplashGate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetStartupSplashShown();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetStartupSplashShown();
  });

  it('shows white logo splash for ~3s before mounting children', () => {
    render(
      <AppStartupSplashGate>
        <div data-testid="app-ready-child">Ready</div>
      </AppStartupSplashGate>,
    );

    expect(screen.getByTestId('app-startup-splash')).toBeTruthy();
    expect(screen.getByText('FourAndSquare')).toBeTruthy();
    expect(screen.queryByTestId('app-ready-child')).toBeNull();
    expect(hasStartupSplashShown()).toBe(false);

    act(() => {
      vi.advanceTimersByTime(STARTUP_SPLASH_DURATION_MS - 100);
    });
    expect(screen.getByTestId('app-startup-splash')).toBeTruthy();
    expect(screen.queryByTestId('app-ready-child')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.queryByTestId('app-startup-splash')).toBeNull();
    expect(screen.getByTestId('app-ready-child')).toBeTruthy();
    expect(hasStartupSplashShown()).toBe(true);
  });

  it('does not re-show splash once already shown in current app session', () => {
    const first = render(
      <AppStartupSplashGate>
        <div data-testid="app-ready-child">First</div>
      </AppStartupSplashGate>,
    );
    act(() => {
      vi.advanceTimersByTime(STARTUP_SPLASH_DURATION_MS);
    });
    expect(hasStartupSplashShown()).toBe(true);
    first.unmount();

    render(
      <AppStartupSplashGate>
        <div data-testid="app-ready-child">Second</div>
      </AppStartupSplashGate>,
    );
    expect(screen.queryByTestId('app-startup-splash')).toBeNull();
    expect(screen.getByTestId('app-ready-child')).toBeTruthy();
  });
});
