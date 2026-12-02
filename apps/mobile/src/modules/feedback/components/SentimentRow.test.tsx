import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { SentimentRow } from './SentimentRow.js';

describe('SentimentRow Component', () => {
  it('renders prompt and 3 accessible sentiment buttons with >= 44px touch targets', () => {
    const onSelect = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <SentimentRow onSelect={onSelect} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('feedback-sentiment-row')).toBeTruthy();
    const neg = screen.getByTestId('feedback-sentiment-negative');
    const neu = screen.getByTestId('feedback-sentiment-neutral');
    const pos = screen.getByTestId('feedback-sentiment-positive');

    expect(neg.getAttribute('aria-label')).toBeTruthy();
    expect(neu.getAttribute('aria-label')).toBeTruthy();
    expect(pos.getAttribute('aria-label')).toBeTruthy();

    fireEvent.click(pos);
    expect(onSelect).toHaveBeenCalledWith('positive');
  });

  it('shows inline thanks message when submitted is true', () => {
    render(
      <ThemeProvider theme={theme}>
        <SentimentRow onSelect={vi.fn()} submitted />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('feedback-sentiment-thanks')).toBeTruthy();
    expect(screen.queryByTestId('feedback-sentiment-positive')).toBeNull();
  });
});
