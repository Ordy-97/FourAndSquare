import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { MapAnchorFab } from './MapAnchorFab.js';

describe('MapAnchorFab', () => {
  it('renders up arrow by default or when direction is up', () => {
    const handleClick = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <MapAnchorFab visible direction="up" onClick={handleClick} />
      </ThemeProvider>,
    );

    const button = screen.getByTestId('map-anchor-fab');
    expect(button).toBeDefined();
    expect(button.getAttribute('data-direction')).toBe('up');
    expect(button.querySelector('[data-testid="ArrowUpwardIcon"]')).toBeDefined();

    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders down arrow when direction is down', () => {
    render(
      <ThemeProvider theme={theme}>
        <MapAnchorFab visible direction="down" onClick={vi.fn()} />
      </ThemeProvider>,
    );

    const button = screen.getByTestId('map-anchor-fab');
    expect(button.getAttribute('data-direction')).toBe('down');
    expect(button.querySelector('[data-testid="ArrowDownwardIcon"]')).toBeDefined();
  });
});
