import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { CarnetScreen, setMotifsStoragePort, useMotifsStore } from '../index.js';

describe('CarnetScreen', () => {
  beforeEach(async () => {
    setFeatureFlagOverride('motifs', true);
    setMotifsStoragePort(createMemoryStorage());
    await useMotifsStore.getState().reset();
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('renders 8 cards with discovered mini-grids and undiscovered dashed silhouettes', async () => {
    await useMotifsStore.getState().recordMatchMotifs([{ motifId: 'fork', count: 1 }], 'att-1');

    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <CarnetScreen />
        </ThemeProvider>
      </MemoryRouter>,
    );

    const forkCard = screen.getByTestId('carnet-card-fork');
    expect(forkCard.getAttribute('data-discovered')).toBe('true');
    expect(forkCard.getAttribute('data-tier')).toBe('1');
    expect(screen.getByTestId('motif-minigrid-fork')).toBeTruthy();
    expect(forkCard.textContent).toMatch(/1\/5/);

    const giantCard = screen.getByTestId('carnet-card-giant');
    expect(giantCard.getAttribute('data-discovered')).toBe('false');
    expect(giantCard.textContent).not.toMatch(/Géant|Giant/i);

    fireEvent.click(screen.getByRole('button', { name: /Double menace|Double Threat/i }));
    expect(screen.getByTestId('motif-minigrid-fork')).toBeTruthy();
  });
});
