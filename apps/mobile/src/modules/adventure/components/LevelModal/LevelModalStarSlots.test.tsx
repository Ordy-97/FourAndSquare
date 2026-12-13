import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import {
  resetFeatureFlagOverrides,
  setFeatureFlagOverride,
} from '../../../../shared/config/index.js';
import '../../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../../model/schema.js';
import { LevelModal } from './LevelModal.js';

const levelWithSlots = adventureLevelSchema.parse({
  id: 'level-14',
  number: 14,
  chapterId: 'chapter-3',
  nameKey: 'adventure.levels.14.name',
  config: {
    nbRow: 7,
    nbCol: 7,
    only: false,
    iaLevel: 3,
    totalPoint: 5,
    stars: { metric: 'moves', two: 16, three: 13 },
    starSlots: { motif: 'chain', challenge: { kind: 'moves', value: 13 } },
  },
});

describe('LevelModal star slots (L1)', () => {
  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('shows 3 interactive slot icons and opens popovers on tap without blocking start', () => {
    setFeatureFlagOverride('motifs', true);
    const onStart = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <LevelModal level={levelWithSlots} open={true} onClose={vi.fn()} onStart={onStart} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('star-slot-win')).toBeTruthy();
    expect(screen.getByTestId('star-slot-motif')).toBeTruthy();
    expect(screen.getByTestId('star-slot-challenge')).toBeTruthy();

    fireEvent.click(screen.getByTestId('star-slot-motif'));
    expect(screen.getByTestId('star-slot-motif-popover')).toBeTruthy();
    expect(screen.getByTestId('motif-minigrid-chain')).toBeTruthy();

    fireEvent.click(screen.getByTestId('star-slot-challenge'));
    expect(screen.getByTestId('star-slot-challenge-popover')).toBeTruthy();

    fireEvent.click(screen.getByTestId('start-level-button'));
    expect(onStart).toHaveBeenCalledWith(levelWithSlots);
  });
});
