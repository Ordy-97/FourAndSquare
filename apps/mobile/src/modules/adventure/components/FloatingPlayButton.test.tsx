import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../model/schema.js';
import { FloatingPlayButton } from './FloatingPlayButton.js';

const mockLevel = adventureLevelSchema.parse({
  id: 'level-4',
  number: 4,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.4.name',
  config: {
    nbRow: 4,
    nbCol: 4,
    only: true,
    totalPoint: 1,
    victoryCondition: 'targetScore',
    mode: 'normal',
  },
});

describe('FloatingPlayButton', () => {
  it('renders null when level is null', () => {
    const { container } = render(<FloatingPlayButton level={null} onClick={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders button with correct text and handles click', () => {
    const handleClick = vi.fn();
    render(<FloatingPlayButton level={mockLevel} onClick={handleClick} />);

    const button = screen.getByTestId('floating-play-button');
    expect(button).toBeDefined();
    expect(button.textContent).toContain('4');

    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
