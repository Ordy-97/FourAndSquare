import { useMemo } from 'react';
import { alpha, useColorScheme, useTheme, type Theme } from '@mui/material/styles';
import { CELL_FILL_OPACITY, CELL_FILL_OPACITY_PLAYER2 } from '../config/index.js';
import type { BoardPalette } from '../draw/index.js';

function resolveActiveMode(
  mode: string | undefined,
  systemMode: string | undefined,
  fallback: 'light' | 'dark',
): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  if (mode === 'system') return systemMode === 'dark' ? 'dark' : 'light';
  return fallback;
}

export function buildBoardPalette(theme: Theme, mode?: 'light' | 'dark'): BoardPalette {
  const activePalette = (mode && theme.colorSchemes?.[mode]?.palette) ?? theme.palette;
  const p1 = activePalette.primary.main;
  const p2 = activePalette.secondary.main;
  const fill1 = alpha(p1, CELL_FILL_OPACITY);
  const fill2 = alpha(p2, CELL_FILL_OPACITY_PLAYER2);
  const cream = activePalette.background.default;

  return {
    gridLine: activePalette.divider,
    dotEmpty: activePalette.text.secondary,
    dotEmptyBorder: cream,
    dotInactive: activePalette.action.disabled,
    dotToHit: activePalette.warning.main,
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
    uncountedSquareBorder: alpha(activePalette.text.secondary, 0.45),
    uncountedSquareFill: alpha(activePalette.text.secondary, 0.08),
    visualAids1: alpha(p1, 0.65),
    visualAids2: alpha(p2, 0.65),
    hintRing: p2,
    dotNeutral: alpha(activePalette.text.primary, 0.7),
    dotNeutralBorder: cream,
    comboShadow: alpha(cream, 0.9),
  };
}

export function useBoardPalette(): BoardPalette {
  const theme = useTheme();
  const { mode, systemMode } = useColorScheme();
  const fallback = theme.palette.mode === 'dark' ? 'dark' : 'light';
  const resolvedMode = resolveActiveMode(mode, systemMode, fallback);
  return useMemo(() => buildBoardPalette(theme, resolvedMode), [theme, resolvedMode]);
}
