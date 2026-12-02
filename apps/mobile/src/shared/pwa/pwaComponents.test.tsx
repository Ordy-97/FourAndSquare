import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '../i18n/index.js';
import { PwaInstallBanner } from './PwaInstallBanner.js';
import { PwaInstallDialog } from './PwaInstallDialog.js';

describe('PWA UI Components', () => {
  it('renders PwaInstallBanner with install and dismiss actions', () => {
    const handleInstall = vi.fn();
    const handleDismiss = vi.fn();
    render(<PwaInstallBanner onInstall={handleInstall} onDismiss={handleDismiss} />);

    expect(screen.getByTestId('pwa-install-banner')).toBeDefined();
    fireEvent.click(screen.getByTestId('pwa-install-banner-button'));
    expect(handleInstall).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /ignorer|dismiss/i }));
    expect(handleDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders PwaInstallDialog for iOS mentioning Safari and optional transfer code slot', () => {
    const handleClose = vi.fn();
    render(
      <PwaInstallDialog
        open
        onClose={handleClose}
        platform="ios"
        transferCodeSlot={<div data-testid="slot-code">K7M2QX</div>}
      />,
    );

    expect(screen.getByTestId('pwa-install-dialog')).toBeDefined();
    expect(screen.getAllByText(/Safari/i).length).toBeGreaterThan(0);
    expect(screen.getByTestId('slot-code')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /j’ai compris|got it/i }));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders PwaInstallDialog for Android mentioning Chrome and native prompt action', () => {
    const handlePrompt = vi.fn();
    render(
      <PwaInstallDialog
        open
        onClose={vi.fn()}
        platform="android"
        canPromptNative
        onPromptNative={handlePrompt}
      />,
    );

    expect(screen.getAllByText(/Chrome/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /installer maintenant|install now/i }));
    expect(handlePrompt).toHaveBeenCalledTimes(1);
  });
});
