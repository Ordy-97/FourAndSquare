import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { DefeatActions, VictoryActions } from './ResultDialogActions.js';

describe('ResultDialogActions Component', () => {
  it('VictoryActions: renders Niveau suivant and Rejouer, without Continuer button', () => {
    const onNextLevel = vi.fn();
    const onReplay = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <VictoryActions
          hasNextLevel
          onContinue={vi.fn()}
          onReplay={onReplay}
          onNextLevel={onNextLevel}
        />
      </ThemeProvider>,
    );

    const nextBtn = screen.getByTestId('result-next-level-button');
    expect(nextBtn).toBeTruthy();
    expect(nextBtn.textContent).toContain('Niveau suivant');
    fireEvent.click(nextBtn);
    expect(onNextLevel).toHaveBeenCalledTimes(1);

    const replayBtn = screen.getByTestId('result-replay-button');
    expect(replayBtn).toBeTruthy();
    expect(replayBtn.textContent).toContain('Rejouer');
    fireEvent.click(replayBtn);
    expect(onReplay).toHaveBeenCalledTimes(1);

    expect(screen.queryByTestId('result-continue-button')).toBeNull();
  });

  it('VictoryActions: displays Nouveaux niveaux bientôt on last level', () => {
    render(
      <ThemeProvider theme={theme}>
        <VictoryActions hasNextLevel={false} onContinue={vi.fn()} onReplay={vi.fn()} />
      </ThemeProvider>,
    );

    expect(screen.queryByTestId('result-next-level-button')).toBeNull();
    const soonNotice = screen.getByTestId('result-new-levels-soon');
    expect(soonNotice).toBeTruthy();
    expect(soonNotice.textContent).toContain('Nouveaux niveaux bientôt');
    expect(screen.getByTestId('result-replay-button')).toBeTruthy();
  });

  it('DefeatActions: renders Réessayer and Retour à la carte, without Continuer', () => {
    const onReplay = vi.fn();
    const onBackToMap = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <DefeatActions onReplay={onReplay} onBackToMap={onBackToMap} />
      </ThemeProvider>,
    );

    const retryBtn = screen.getByTestId('result-retry-button');
    expect(retryBtn).toBeTruthy();
    expect(retryBtn.textContent).toContain('Réessayer');
    fireEvent.click(retryBtn);
    expect(onReplay).toHaveBeenCalledTimes(1);

    const mapBtn = screen.getByTestId('result-back-to-map-button');
    expect(mapBtn).toBeTruthy();
    expect(mapBtn.textContent).toContain('Retour à la carte');
    fireEvent.click(mapBtn);
    expect(onBackToMap).toHaveBeenCalledTimes(1);

    expect(screen.queryByTestId('result-continue-button')).toBeNull();
  });
});
