import { useMemo } from 'react';
import { alpha, useTheme, type Theme } from '@mui/material/styles';
import { CELL_FILL_OPACITY, CELL_FILL_OPACITY_PLAYER2 } from '../config/index.js';
import type { BoardPalette } from '../draw/index.js';

export function buildBoardPalette(theme: Theme): BoardPalette {
  const p1 = theme.palette.primary.main;
  const p2 = theme.palette.secondary.main;
  const fill1 = alpha(p1, CELL_FILL_OPACITY);
  const fill2 = alpha(p2, CELL_FILL_OPACITY_PLAYER2);
  const cream = theme.palette.background.default;

  return {
    gridLine: theme.palette.divider,
    dotEmpty: theme.palette.text.secondary,
    dotEmptyBorder: cream,
    dotInactive: theme.palette.action.disabled,
    dotToHit: theme.palette.warning.main,
    dotPressed: alpha(p1, 0.2),
    player1: p1,
    player2: p2,
    player2InnerDot: cream,
    cellFill1: fill1,
    cellFill2: fill2,
    squareFill1: fill1,
    squareFill2: fill2,
    squareBorder1: p1,
    squareBorder2: p2,
    visualAids1: alpha(p1, 0.65),
    visualAids2: alpha(p2, 0.65),
    hintRing: p2,
    dotNeutral: alpha(theme.palette.text.primary, 0.7),
    dotNeutralBorder: cream,
  };
}

export function useBoardPalette(): BoardPalette {
  const theme = useTheme();
  return useMemo(() => buildBoardPalette(theme), [theme]);
}
