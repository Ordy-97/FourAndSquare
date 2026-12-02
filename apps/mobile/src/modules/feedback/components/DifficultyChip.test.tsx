import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { DifficultyChip } from './DifficultyChip.js';

describe('DifficultyChip Component', () => {
  it('triggers onReport once on tap and displays reported state afterwards', () => {
    const onReport = vi.fn();
    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <DifficultyChip reported={false} onReport={onReport} />
      </ThemeProvider>,
    );

    const chip = screen.getByTestId('feedback-difficulty-chip');
    fireEvent.click(chip);
    expect(onReport).toHaveBeenCalledTimes(1);

    rerender(
      <ThemeProvider theme={theme}>
        <DifficultyChip reported={true} onReport={onReport} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('feedback-difficulty-reported')).toBeTruthy();
    expect(screen.queryByTestId('feedback-difficulty-chip')).toBeNull();
  });
});
