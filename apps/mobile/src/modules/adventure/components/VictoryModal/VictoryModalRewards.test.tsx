import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import {
  resetFeatureFlagOverrides,
  setFeatureFlagOverride,
} from '../../../../shared/config/index.js';
import '../../../../shared/i18n/index.js';
import { VictoryModal, type VictoryModalProps } from './VictoryModal.js';

function renderModal(props?: Partial<VictoryModalProps>) {
  return render(
    <ThemeProvider theme={theme}>
      <VictoryModal
        open={true}
        stars={3}
        coinsGained={45}
        xpGained={190}
        stonesGained={2}
        onClose={vi.fn()}
        onReplay={vi.fn()}
        {...props}
      />
    </ThemeProvider>,
  );
}

describe('VictoryModal Rewards Integration', () => {
  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('always shows coins, XP, and stones tiles even when rewards flag is off, hiding chest and toast', () => {
    setFeatureFlagOverride('rewards', false);
    renderModal({
      chestSummary: { kind: 'argent', reason: 'threeStarsFirstTry' },
      completedQuestIds: ['winLevels'],
    });
    expect(screen.getByTestId('result-rewards-row')).toBeTruthy();
    expect(screen.getByTestId('result-coins-pill')).toBeTruthy();
    expect(screen.getByTestId('result-xp-chip')).toBeTruthy();
    expect(screen.getByTestId('result-stones-pill')).toBeTruthy();
    expect(screen.queryByTestId('victory-chest-earned-card')).toBeNull();
    expect(screen.queryByTestId('victory-quest-toast')).toBeNull();
  });

  it('renders earned chest card with reason and quest toast when rewards flag is on', () => {
    setFeatureFlagOverride('rewards', true);
    renderModal({
      chestSummary: { kind: 'argent', reason: 'threeStarsFirstTry' },
      completedQuestIds: ['threeStars'],
    });
    expect(screen.getByTestId('victory-chest-earned-card').textContent).toMatch(
      /Coffre d’argent gagné/,
    );
    expect(screen.getByTestId('victory-chest-earned-card').textContent).toMatch(
      /3 étoiles du premier coup/,
    );
    expect(screen.getByTestId('victory-quest-toast').getAttribute('role')).toBe('status');
    expect(screen.getByTestId('victory-quest-toast').textContent).toMatch(/Quête terminée/);
  });

  it('renders full slots card with link button when chest slots are full', () => {
    setFeatureFlagOverride('rewards', true);
    const onOpenRewards = vi.fn();
    renderModal({ chestSummary: { full: true }, onOpenRewards });
    expect(screen.getByTestId('victory-chest-full-card')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Récompenses' }));
    expect(onOpenRewards).toHaveBeenCalledTimes(1);
  });
});
