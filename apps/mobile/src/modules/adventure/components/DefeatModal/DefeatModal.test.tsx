import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import '../../../../shared/i18n/index.js';
import { DefeatModal, type DefeatModalProps } from './DefeatModal.js';

function renderDefeatModal(props?: Partial<DefeatModalProps>) {
  const onClose = vi.fn();
  const onRetry = vi.fn();
  const onBackToMap = vi.fn();
  const result = render(
    <ThemeProvider theme={theme}>
      <DefeatModal
        open={true}
        onClose={onClose}
        onRetry={onRetry}
        onBackToMap={onBackToMap}
        reason="opponentWon"
        consumesLife={false}
        {...props}
      />
    </ThemeProvider>,
  );
  return { ...result, onClose, onRetry, onBackToMap };
}

describe('DefeatModal Component', () => {
  it('renders correctly matching snapshot with icon, title, reason, and buttons', () => {
    const { asFragment } = renderDefeatModal();
    expect(asFragment()).toMatchSnapshot();

    expect(screen.getByTestId('defeat-modal-icon')).toBeTruthy();
    expect(screen.getByTestId('defeat-modal-title')).toBeTruthy();
    expect(screen.getByTestId('defeat-modal-reason')).toBeTruthy();
    expect(screen.getByTestId('result-retry-button')).toBeTruthy();
    expect(screen.getByTestId('result-back-to-map-button')).toBeTruthy();
  });

  it('triggers onRetry when retry button is clicked', () => {
    const { onRetry } = renderDefeatModal();
    fireEvent.click(screen.getByTestId('result-retry-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('triggers onBackToMap when back to map button is clicked', () => {
    const { onBackToMap } = renderDefeatModal();
    fireEvent.click(screen.getByTestId('result-back-to-map-button'));
    expect(onBackToMap).toHaveBeenCalledTimes(1);
  });

  it('triggers onClose when close button is clicked', () => {
    const { onClose } = renderDefeatModal();
    fireEvent.click(screen.getByTestId('result-close-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('displays life loss chip when consumesLife is true and not tutorial', () => {
    renderDefeatModal({ consumesLife: true, isTutorial: false });
    expect(screen.getByText('-1 vie')).toBeTruthy();
  });

  it('hides life loss chip for tutorial levels', () => {
    renderDefeatModal({ consumesLife: true, isTutorial: true });
    expect(screen.queryByText('-1 vie')).toBeNull();
  });

  it('renders movesExceeded and lockRequired reasons cleanly', () => {
    renderDefeatModal({ reason: 'movesExceeded' });
    expect(screen.getByText('Nombre de coups maximum dépassé.')).toBeTruthy();

    renderDefeatModal({ reason: 'lockRequired' });
    expect(
      screen.getByText('Deux menaces pour 1 coup : active le Verrou en bas avant de jouer !'),
    ).toBeTruthy();
  });
});
