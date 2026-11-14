import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ComingSoonBanner } from './ComingSoonBanner.js';

describe('ComingSoonBanner', () => {
  it('renders default French texts and icons', () => {
    render(<ComingSoonBanner onReplay={vi.fn()} />);

    expect(screen.getByTestId('coming-soon-banner')).toBeTruthy();
    expect(screen.getByTestId('coming-soon-title').textContent).toBe('Tu es allé au bout !');
    expect(screen.getByTestId('coming-soon-subtitle').textContent).toBe(
      'Les prochains chapitres arrivent bientôt.',
    );
    expect(screen.getByTestId('coming-soon-replay-button').textContent).toBe('Rejouer un chapitre');
  });

  it('renders custom texts when passed via props', () => {
    render(
      <ComingSoonBanner
        onReplay={vi.fn()}
        title="Custom Title"
        subtitle="Custom Subtitle"
        buttonText="Custom Action"
      />,
    );

    expect(screen.getByTestId('coming-soon-title').textContent).toBe('Custom Title');
    expect(screen.getByTestId('coming-soon-subtitle').textContent).toBe('Custom Subtitle');
    expect(screen.getByTestId('coming-soon-replay-button').textContent).toBe('Custom Action');
  });

  it('triggers onReplay when clicking the button', () => {
    const handleReplay = vi.fn();
    render(<ComingSoonBanner onReplay={handleReplay} />);

    fireEvent.click(screen.getByTestId('coming-soon-replay-button'));
    expect(handleReplay).toHaveBeenCalledTimes(1);
  });
});
