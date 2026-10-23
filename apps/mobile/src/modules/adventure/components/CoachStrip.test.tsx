import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../../../shared/i18n/index.js';
import { CoachStrip } from './CoachStrip.js';

describe('CoachStrip', () => {
  it('renders fixed 40px height container', () => {
    render(<CoachStrip />);
    const strip = screen.getByTestId('coach-strip');
    expect(strip).toBeTruthy();
    expect(window.getComputedStyle(strip).height).toBe('40px');
  });

  it('renders coach icon and message phrase when messageKey is provided', () => {
    render(<CoachStrip messageKey="adventure.tutorial.level1" />);
    expect(screen.getByTestId('coach-icon')).toBeTruthy();
    const strip = screen.getByTestId('coach-strip');
    expect(strip.getAttribute('data-coach-message')).toBe('adventure.tutorial.level1');
  });

  it('renders checkmark when completedRecently is true', () => {
    render(<CoachStrip messageKey="adventure.tutorial.level1" completedRecently={true} />);
    expect(screen.getByTestId('coach-checkmark')).toBeTruthy();
    expect(screen.queryByTestId('coach-icon')).toBeNull();
  });
});
