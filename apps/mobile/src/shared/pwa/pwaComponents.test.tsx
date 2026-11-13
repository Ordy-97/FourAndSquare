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
    const installBtn = screen.getByTestId('pwa-install-banner-button');
    fireEvent.click(installBtn);
    expect(handleInstall).toHaveBeenCalledTimes(1);

    const closeBtn = screen.getByRole('button', { name: /ignorer|dismiss/i });
    fireEvent.click(closeBtn);
    expect(handleDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders PwaInstallDialog for iOS platform with 3 instructions', () => {
    const handleClose = vi.fn();
    render(<PwaInstallDialog open onClose={handleClose} platform="ios" />);

    expect(screen.getByTestId('pwa-install-dialog')).toBeDefined();
    expect(screen.getAllByText(/Safari/i).length).toBeGreaterThan(0);

    const understoodBtn = screen.getByRole('button', { name: /j’ai compris|got it/i });
    fireEvent.click(understoodBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders PwaInstallDialog for Android platform with native prompt action', () => {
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

    const promptBtn = screen.getByRole('button', { name: /installer maintenant|install now/i });
    fireEvent.click(promptBtn);
    expect(handlePrompt).toHaveBeenCalledTimes(1);
  });
});
