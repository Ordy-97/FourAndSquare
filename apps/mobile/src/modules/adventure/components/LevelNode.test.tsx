import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../model/schema.js';
import { LevelNode } from './LevelNode.js';

const mockLevel = adventureLevelSchema.parse({
  id: 'level-1',
  number: 1,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.1.name',
  showAids: false,
  config: {
    nbRow: 4,
    nbCol: 4,
    only: true,
    totalPoint: 1,
    coups: 4,
    coup2: 6,
    coup3: 4,
    victoryCondition: 'targetScore',
    mode: 'normal',
  },
});

const mockPosition = { levelIndex: 0, xPercent: 50, yOffsetPx: 100 };

function renderNode(props: Partial<Parameters<typeof LevelNode>[0]>) {
  return render(
    <ThemeProvider theme={theme}>
      <LevelNode
        level={mockLevel}
        position={mockPosition}
        isUnlocked={props.isUnlocked ?? true}
        isActive={props.isActive ?? false}
        stars={props.stars ?? 0}
        isLastLevel={props.isLastLevel ?? false}
        onSelect={props.onSelect ?? vi.fn()}
      />
    </ThemeProvider>,
  );
}

describe('LevelNode component', () => {
  it('renders in locked state with disabled button and lock icon', () => {
    renderNode({ isUnlocked: false });
    const btn = screen.getByTestId('level-node-1');
    expect(btn).toHaveProperty('disabled', true);
    expect(screen.getByTestId('lock-icon-1')).toBeTruthy();
    expect(screen.queryByTestId('player-pawn')).toBeNull();
    expect(screen.queryByTestId('star-rating-1')).toBeNull();
  });

  it('renders in active state with pawn and click handler', () => {
    const onSelect = vi.fn();
    renderNode({ isUnlocked: true, isActive: true, onSelect });
    const btn = screen.getByTestId('level-node-1');
    expect(btn).not.toHaveProperty('disabled', true);
    expect(btn.getAttribute('data-level-id')).toBe('level-1');
    expect(screen.getByTestId('player-pawn')).toBeTruthy();

    fireEvent.click(btn);
    expect(onSelect).toHaveBeenCalledWith(mockLevel);
  });

  it('renders in completed state with 2 filled stars and 1 empty star', () => {
    renderNode({ isUnlocked: true, isActive: false, stars: 2 });
    const rating = screen.getByTestId('star-rating-1');
    expect(rating).toBeTruthy();

    const filledStars = screen.getAllByTestId('star-filled');
    const emptyStars = screen.getAllByTestId('star-empty');
    expect(filledStars).toHaveLength(2);
    expect(emptyStars).toHaveLength(1);
  });

  it('renders final chapter boss level with larger node and trophy icon', () => {
    renderNode({ isUnlocked: true, isLastLevel: true });
    expect(screen.getByTestId('trophy-icon-1')).toBeTruthy();
  });
});
