import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import '../../../../shared/i18n/index.js';
import { ArenaUnlockModal, type ArenaUnlockModalProps } from './ArenaUnlockModal.js';

function renderArenaUnlockModal(props?: Partial<ArenaUnlockModalProps>) {
  const onDiscover = vi.fn();
  const onLater = vi.fn();
  const onClose = vi.fn();
  const result = render(
    <ThemeProvider theme={theme}>
      <ArenaUnlockModal
        open={true}
        onDiscover={onDiscover}
        onLater={onLater}
        onClose={onClose}
        {...props}
      />
    </ThemeProvider>,
  );
  return { ...result, onDiscover, onLater, onClose };
}

describe('ArenaUnlockModal Component', () => {
  it('renders correctly matching snapshot with trophy, title, subtitle and action buttons', () => {
    const { asFragment } = renderArenaUnlockModal();
    expect(asFragment()).toMatchSnapshot();

    expect(screen.getByTestId('arena-unlock-trophy')).toBeTruthy();
    expect(screen.getByTestId('arena-unlock-title')).toBeTruthy();
    expect(screen.getByTestId('arena-unlock-subtitle')).toBeTruthy();
    expect(screen.getByTestId('arena-unlock-confirm-button')).toBeTruthy();
    expect(screen.getByTestId('arena-unlock-later-button')).toBeTruthy();
  });

  it('triggers onDiscover when discover button is clicked', () => {
    const { onDiscover } = renderArenaUnlockModal();
    fireEvent.click(screen.getByTestId('arena-unlock-confirm-button'));
    expect(onDiscover).toHaveBeenCalledTimes(1);
  });

  it('triggers onLater when later button is clicked', () => {
    const { onLater } = renderArenaUnlockModal();
    fireEvent.click(screen.getByTestId('arena-unlock-later-button'));
    expect(onLater).toHaveBeenCalledTimes(1);
  });

  it('falls back to onConfirm if onDiscover is not provided', () => {
    const onConfirm = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <ArenaUnlockModal open={true} onConfirm={onConfirm} />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByTestId('arena-unlock-confirm-button'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('falls back to onClose if neither onDiscover nor onConfirm is provided', () => {
    const onClose = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <ArenaUnlockModal open={true} onClose={onClose} />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByTestId('arena-unlock-confirm-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('falls back to onClose if onLater is not provided', () => {
    const onClose = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <ArenaUnlockModal open={true} onClose={onClose} />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByTestId('arena-unlock-later-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
