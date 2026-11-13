import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import '../../../../shared/i18n/index.js';
import { VictoryModal, type VictoryModalProps } from './VictoryModal.js';

function renderVictoryModal(props?: Partial<VictoryModalProps>) {
  const onClose = vi.fn();
  const onNextLevel = vi.fn();
  const onReplay = vi.fn();
  const result = render(
    <ThemeProvider theme={theme}>
      <VictoryModal
        open={true}
        stars={3}
        onClose={onClose}
        onNextLevel={onNextLevel}
        onReplay={onReplay}
        {...props}
      />
    </ThemeProvider>,
  );
  return { ...result, onClose, onNextLevel, onReplay };
}

describe('VictoryModal Component', () => {
  it('renders correctly matching snapshot with trophy, title, and stars', () => {
    const { asFragment } = renderVictoryModal();
    expect(asFragment()).toMatchSnapshot();

    expect(screen.getByTestId('victory-modal-trophy')).toBeTruthy();
    expect(screen.getByTestId('victory-modal-title')).toBeTruthy();
    expect(screen.getByTestId('star-rating')).toBeTruthy();
    expect(screen.getByTestId('result-next-level-button')).toBeTruthy();
    expect(screen.getByTestId('result-replay-button')).toBeTruthy();
  });

  it('triggers onNextLevel on next button click', () => {
    const { onNextLevel } = renderVictoryModal();
    const nextBtn = screen.getByTestId('result-next-level-button');
    fireEvent.click(nextBtn);
    expect(onNextLevel).toHaveBeenCalledTimes(1);
  });

  it('triggers onReplay on replay button click', () => {
    const { onReplay } = renderVictoryModal();
    const replayBtn = screen.getByTestId('result-replay-button');
    fireEvent.click(replayBtn);
    expect(onReplay).toHaveBeenCalledTimes(1);
  });

  it('triggers onClose on close button click', () => {
    const { onClose } = renderVictoryModal();
    const closeBtn = screen.getByTestId('result-close-button');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders streak badge when streak is positive', () => {
    renderVictoryModal({ streak: 5 });
    expect(screen.getByTestId('streak-badge')).toBeTruthy();
    expect(screen.getByText(/5 wins/i)).toBeTruthy();
  });

  it('does not render streak badge when streak is 0', () => {
    renderVictoryModal({ streak: 0 });
    expect(screen.queryByTestId('streak-badge')).toBeNull();
  });
});
