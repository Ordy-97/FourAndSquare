import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PwaInstallModal } from './PwaInstallModal.js';

describe('PwaInstallModal Component', () => {
  it('renders all visual elements when open', () => {
    render(<PwaInstallModal open={true} onInstall={vi.fn()} onDismiss={vi.fn()} />);

    expect(screen.getByTestId('pwa-install-modal')).toBeTruthy();
    expect(screen.getByAltText('FourAndSquare')).toBeTruthy();
    expect(screen.getByText('Installe FourAndSquare')).toBeTruthy();
    expect(
      screen.getByText('Lance le jeu en un tap pour une expérience plus fluide.'),
    ).toBeTruthy();
    expect(screen.getByText('Plus fluide')).toBeTruthy();
    expect(screen.getByText('Rappels')).toBeTruthy();
    expect(screen.getByText('Plus rapide')).toBeTruthy();
    expect(screen.getByTestId('pwa-install-submit')).toBeTruthy();
    expect(screen.getByTestId('pwa-install-dismiss')).toBeTruthy();
  });

  it('triggers onInstall when Installer button is clicked', () => {
    const onInstall = vi.fn();
    render(<PwaInstallModal open={true} onInstall={onInstall} onDismiss={vi.fn()} />);

    fireEvent.click(screen.getByTestId('pwa-install-submit'));
    expect(onInstall).toHaveBeenCalledTimes(1);
  });

  it('triggers onDismiss when Pas maintenant button is clicked', () => {
    const onDismiss = vi.fn();
    render(<PwaInstallModal open={true} onInstall={vi.fn()} onDismiss={onDismiss} />);

    fireEvent.click(screen.getByTestId('pwa-install-dismiss'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
