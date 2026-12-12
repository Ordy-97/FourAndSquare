import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import { i18n } from '../../../../shared/i18n/index.js';
import { analyticsService } from '../../../../services/analyticsService.js';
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
  afterEach(async () => {
    await i18n.changeLanguage('fr');
  });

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

  it('renders localized streak badge in French and English (singular & plural)', async () => {
    const { rerender } = renderVictoryModal({ streak: 1 });
    expect(screen.getByText(/1 victoire$/i)).toBeTruthy();

    rerender(
      <ThemeProvider theme={theme}>
        <VictoryModal open={true} stars={3} streak={5} onClose={vi.fn()} onReplay={vi.fn()} />
      </ThemeProvider>,
    );
    expect(screen.getByText(/5 victoires/i)).toBeTruthy();

    await i18n.changeLanguage('en');
    rerender(
      <ThemeProvider theme={theme}>
        <VictoryModal open={true} stars={3} streak={1} onClose={vi.fn()} onReplay={vi.fn()} />
      </ThemeProvider>,
    );
    expect(screen.getByText(/1 win$/i)).toBeTruthy();

    rerender(
      <ThemeProvider theme={theme}>
        <VictoryModal open={true} stars={3} streak={5} onClose={vi.fn()} onReplay={vi.fn()} />
      </ThemeProvider>,
    );
    expect(screen.getByText(/5 wins/i)).toBeTruthy();
  });

  it('does not render streak badge when streak is 0', () => {
    renderVictoryModal({ streak: 0 });
    expect(screen.queryByTestId('streak-badge')).toBeNull();
  });

  it('renders "Voir ma progression" when isLastLevel is true and triggers onViewProgress', () => {
    const onViewProgress = vi.fn();
    renderVictoryModal({ isLastLevel: true, onViewProgress });

    expect(screen.queryByTestId('result-next-level-button')).toBeNull();
    const progressBtn = screen.getByTestId('result-view-progress-button');
    expect(progressBtn).toBeTruthy();

    fireEvent.click(progressBtn);
    expect(onViewProgress).toHaveBeenCalledTimes(1);
  });

  it('tracks level_completed with final starsEarned directly and only once', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    const { rerender } = renderVictoryModal({
      levelId: 'level-1',
      stars: 0,
      starsEarned: 3,
      turnCount: 5,
    });

    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'level_completed',
      properties: { levelId: 'level-1', stars: 3, turnCount: 5 },
    });

    // Re-render when animation increments stars from 0 to 1
    rerender(
      <ThemeProvider theme={theme}>
        <VictoryModal
          open={true}
          levelId="level-1"
          stars={1}
          starsEarned={3}
          turnCount={5}
          onClose={vi.fn()}
          onNextLevel={vi.fn()}
          onReplay={vi.fn()}
        />
      </ThemeProvider>,
    );

    expect(trackSpy).toHaveBeenCalledTimes(1);
  });

  it('renders chips for offered bonuses', () => {
    renderVictoryModal({
      bonusesOffered: [
        { id: 'hint', count: 3 },
        { id: 'undo', count: 2 },
      ],
    });
    expect(screen.getByTestId('result-bonus-hint-chip')).toBeTruthy();
    expect(screen.getByTestId('result-bonus-undo-chip')).toBeTruthy();
  });
});
