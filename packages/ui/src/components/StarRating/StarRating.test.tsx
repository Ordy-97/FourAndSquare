import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StarRating } from './StarRating.js';

describe('StarRating', () => {
  it('renders 0 earned stars and 3 empty stars when earned is 0', () => {
    render(<StarRating earned={0} />);
    const container = screen.getByTestId('star-rating');
    expect(container).toBeDefined();

    expect(screen.getByTestId('star-0-empty')).toBeDefined();
    expect(screen.getByTestId('star-1-empty')).toBeDefined();
    expect(screen.getByTestId('star-2-empty')).toBeDefined();
    expect(screen.queryByTestId('star-0-earned')).toBeNull();
  });

  it('renders 1 earned star and 2 empty stars when earned is 1', () => {
    render(<StarRating earned={1} />);
    expect(screen.getByTestId('star-0-earned')).toBeDefined();
    expect(screen.getByTestId('star-1-empty')).toBeDefined();
    expect(screen.getByTestId('star-2-empty')).toBeDefined();
  });

  it('renders 2 earned stars and 1 empty star when earned is 2', () => {
    render(<StarRating earned={2} />);
    expect(screen.getByTestId('star-0-earned')).toBeDefined();
    expect(screen.getByTestId('star-1-earned')).toBeDefined();
    expect(screen.getByTestId('star-2-empty')).toBeDefined();
  });

  it('renders 3 earned stars and 0 empty stars when earned is 3', () => {
    render(<StarRating earned={3} />);
    expect(screen.getByTestId('star-0-earned')).toBeDefined();
    expect(screen.getByTestId('star-1-earned')).toBeDefined();
    expect(screen.getByTestId('star-2-earned')).toBeDefined();
    expect(screen.queryByTestId('star-0-empty')).toBeNull();
    expect(screen.queryByTestId('star-1-empty')).toBeNull();
    expect(screen.queryByTestId('star-2-empty')).toBeNull();
  });

  it('does not apply animation class when animate is false (default)', () => {
    render(<StarRating earned={2} />);
    const star0 = screen.getByTestId('star-0-earned');
    const star1 = screen.getByTestId('star-1-earned');

    expect(star0.className).not.toContain('fas-star-pop');
    expect(star1.className).not.toContain('fas-star-pop');
    expect(star0.getAttribute('data-animated')).toBe('false');
  });

  it('applies fas-star-pop animation class to earned stars when animate is true', () => {
    render(<StarRating earned={2} animate />);
    const star0 = screen.getByTestId('star-0-earned');
    const star1 = screen.getByTestId('star-1-earned');
    const star2 = screen.getByTestId('star-2-empty');

    expect(star0.className).toContain('fas-star-pop');
    expect(star1.className).toContain('fas-star-pop');
    expect(star0.getAttribute('data-animated')).toBe('true');
    expect(star1.getAttribute('data-animated')).toBe('true');

    // Empty star should not have animation
    expect(star2.className).not.toContain('fas-star-pop');
    expect(star2.getAttribute('data-animated')).toBe('false');
  });
});
