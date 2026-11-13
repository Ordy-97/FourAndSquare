import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GameModal } from './GameModal.js';

describe('GameModal', () => {
  it('renders children when open is true', () => {
    render(
      <GameModal open onClose={vi.fn()}>
        <div>Modal Content</div>
      </GameModal>,
    );

    expect(screen.getByText('Modal Content')).toBeDefined();
    expect(screen.getByTestId('game-modal')).toBeDefined();
  });

  it('renders with specific variants', () => {
    const { rerender } = render(
      <GameModal open variant="victory">
        <div>Victory</div>
      </GameModal>,
    );
    expect(screen.getByTestId('game-modal').getAttribute('data-variant')).toBe('victory');

    rerender(
      <GameModal open variant="defeat">
        <div>Defeat</div>
      </GameModal>,
    );
    expect(screen.getByTestId('game-modal').getAttribute('data-variant')).toBe('defeat');

    rerender(
      <GameModal open variant="unlock">
        <div>Unlock</div>
      </GameModal>,
    );
    expect(screen.getByTestId('game-modal').getAttribute('data-variant')).toBe('unlock');
  });
});
