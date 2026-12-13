import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { CoinsIndicator } from './EconomyIndicators.js';

function renderCoins(onClick?: () => void) {
  return render(
    <ThemeProvider theme={theme}>
      <CoinsIndicator coins={42} onClick={onClick} />
    </ThemeProvider>,
  );
}

describe('CoinsIndicator', () => {
  it('is a button that opens the shop when a handler is given', () => {
    const onClick = vi.fn();
    renderCoins(onClick);
    const chip = screen.getByTestId('economy-coins-indicator');
    expect(chip.tagName).toBe('BUTTON');
    fireEvent.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('stays a static capsule without handler', () => {
    renderCoins();
    expect(screen.getByTestId('economy-coins-indicator').tagName).not.toBe('BUTTON');
  });
});
