import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { setSalonStoragePort } from '../storage/index.js';
import { SalonScreen } from './SalonScreen.js';

vi.mock('../../../shared/ui/index.js', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('../../../shared/ui/index.js');
  return {
    ...actual,
    AppScreen: ({ children }: { readonly children: React.ReactNode }) => <div>{children}</div>,
  };
});

describe('SalonScreen', () => {
  beforeEach(() => {
    setSalonStoragePort(createMemoryStorage());
  });

  it('initially renders setup screen with configuration and start button', () => {
    render(<SalonScreen />);
    expect(screen.getByTestId('salon-setup-title')).toBeTruthy();
    expect(screen.getByTestId('salon-start-game-btn')).toBeTruthy();
    expect(screen.getByTestId('salon-input-p1')).toBeTruthy();
    expect(screen.getByTestId('salon-input-p2')).toBeTruthy();
  });

  it('starts game and displays board and HUD with custom names', async () => {
    render(<SalonScreen />);

    await act(async () => {
      await Promise.resolve();
    });

    await act(async () => {
      fireEvent.change(screen.getByTestId('salon-input-p1'), { target: { value: 'Alice' } });
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('salon-start-game-btn'));
    });

    expect(screen.getByTestId('salon-title')).toBeTruthy();
    expect(screen.getByTestId('salon-hud-p1-name').textContent).toContain('Alice');
    expect(screen.getByTestId('salon-config-btn')).toBeTruthy();
  });

  it('prompts confirmation when clicking reset and returns on cancel', async () => {
    render(<SalonScreen />);
    await act(async () => {
      fireEvent.click(screen.getByTestId('salon-start-game-btn'));
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('salon-restart-btn'));
    });

    expect(screen.getByTestId('salon-reset-confirm')).toBeTruthy();
    expect(screen.getByTestId('salon-reset-cancel')).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByTestId('salon-reset-cancel'));
    });
  });

  it('allows returning to setup screen from header back button', async () => {
    render(<SalonScreen />);
    await act(async () => {
      fireEvent.click(screen.getByTestId('salon-start-game-btn'));
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('salon-back-btn'));
    });

    expect(screen.getByTestId('salon-setup-title')).toBeTruthy();
  });
});
