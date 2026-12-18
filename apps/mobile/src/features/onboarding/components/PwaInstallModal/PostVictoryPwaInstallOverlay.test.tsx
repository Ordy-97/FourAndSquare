import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import '../../../../shared/i18n/index.js';
import { resetOverlaySlots } from '../../../../shared/lib/overlaySlot.js';
import { resetSessionPrompts } from '../../../../shared/lib/sessionPromptArbiter.js';
import * as pwaHook from '../../../../hooks/usePwaInstall.js';
import { PostVictoryPwaInstallOverlay } from './PostVictoryPwaInstallOverlay.js';

function mockPwaInstall(overrides?: Partial<pwaHook.UsePwaInstallReturn>) {
  const value: pwaHook.UsePwaInstallReturn = {
    isInstallable: true,
    canPromptNative: false,
    platform: 'desktop',
    triggerInstall: vi.fn().mockResolvedValue(undefined),
    dismissInstall: vi.fn(),
    ...overrides,
  };
  vi.spyOn(pwaHook, 'usePwaInstall').mockReturnValue(value);
  return value;
}

describe('PostVictoryPwaInstallOverlay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetOverlaySlots();
    resetSessionPrompts();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    resetOverlaySlots();
    resetSessionPrompts();
  });

  it('does not open before first victory (completedLevelsCount === 0)', async () => {
    mockPwaInstall();
    render(
      <ThemeProvider theme={theme}>
        <PostVictoryPwaInstallOverlay
          completedLevelsCount={0}
          suppressed={false}
          isMapScreen={true}
          onOpenGuide={vi.fn()}
        />
      </ThemeProvider>,
    );
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByTestId('pwa-install-modal')).toBeNull();
  });

  it('opens PwaInstallModal on map after first victory and triggers guide or dismiss', async () => {
    const pwa = mockPwaInstall();
    const onOpenGuide = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <PostVictoryPwaInstallOverlay
          completedLevelsCount={1}
          suppressed={false}
          isMapScreen={true}
          onOpenGuide={onOpenGuide}
        />
      </ThemeProvider>,
    );
    await act(async () => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByTestId('pwa-install-modal')).toBeTruthy();
    fireEvent.click(screen.getByTestId('pwa-install-submit'));
    expect(pwa.dismissInstall).toHaveBeenCalledTimes(1);
    expect(onOpenGuide).toHaveBeenCalledTimes(1);
  });
});
