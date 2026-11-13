import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreakBadge } from './StreakBadge.js';

describe('StreakBadge', () => {
  it('renders count and default label wins', () => {
    render(<StreakBadge count={5} />);
    const badge = screen.getByTestId('streak-badge');
    expect(badge).toBeDefined();
    expect(badge.textContent).toContain('5 wins');
  });

  it('renders with custom label', () => {
    render(<StreakBadge count={3} label="victoires" />);
    const badge = screen.getByTestId('streak-badge');
    expect(badge.textContent).toContain('3 victoires');
  });
});
