import { useMemo } from 'react';
import { alpha, useTheme, type Theme } from '@mui/material/styles';
import type { BoardPalette } from '../draw/index.js';

export function buildBoardPalette(theme: Theme): BoardPalette {
  const p1 = theme.palette.primary.main;
  const p2 = theme.palette.secondary.main;

  return {
    gridLine: theme.palette.divider,
    dotEmpty: alpha(theme.palette.text.primary, 0.22),
    dotInactive: theme.palette.action.disabled,
    dotToHit: theme.palette.warning.main,
    dotPressed: alpha(p1, 0.2),
    player1: p1,
    player2: p2,
    squareFill1: alpha(p1, 0.18),
    squareFill2: alpha(p2, 0.18),
    squareBorder1: p1,
    squareBorder2: p2,
    visualAids1: alpha(p1, 0.65),
    visualAids2: alpha(p2, 0.65),
    hintRing: p2,
  };
}

export function useBoardPalette(): BoardPalette {
  const theme = useTheme();
  return useMemo(() => buildBoardPalette(theme), [theme]);
}
