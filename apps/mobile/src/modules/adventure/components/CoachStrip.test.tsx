import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../../../shared/i18n/index.js';
import { CoachStrip } from './CoachStrip.js';

describe('CoachStrip', () => {
  it('renders fixed 48px height container with mascot', () => {
    render(<CoachStrip />);
    const strip = screen.getByTestId('coach-strip');
    expect(strip).toBeTruthy();
    expect(window.getComputedStyle(strip).height).toBe('48px');
    expect(screen.getByTestId('coach-mascot').getAttribute('data-expression')).toBe('neutral');
  });

  it('renders mascot with expression and bubble when messageKey is provided', () => {
    render(<CoachStrip messageKey="adventure.tutorial.level1" expression="encouraging" />);
    const mascot = screen.getByTestId('coach-mascot');
    expect(mascot.getAttribute('data-expression')).toBe('encouraging');
    const strip = screen.getByTestId('coach-strip');
    expect(strip.getAttribute('data-coach-message')).toBe('adventure.tutorial.level1');
  });

  it('renders happy mascot and checkmark when completedRecently is true', () => {
    render(<CoachStrip messageKey="adventure.tutorial.level1" completedRecently={true} />);
    expect(screen.getByTestId('coach-checkmark')).toBeTruthy();
    expect(screen.getByTestId('coach-mascot').getAttribute('data-expression')).toBe('happy');
  });

  it('renders confirmation message alongside checkmark when completedMessageKey is provided', () => {
    render(
      <CoachStrip
        messageKey="adventure.tutorial.level1Step1"
        completedRecently={true}
        completedMessageKey="adventure.tutorial.firstSquareDone"
      />,
    );
    expect(screen.getByTestId('coach-checkmark')).toBeTruthy();
    expect(screen.getByText('Premier carré !')).toBeTruthy();
    expect(screen.getByTestId('coach-strip').getAttribute('data-coach-completed-message')).toBe(
      'adventure.tutorial.firstSquareDone',
    );
  });
});
