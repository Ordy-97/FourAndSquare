import { createTheme } from '@mui/material/styles';
import type { PaletteOptions } from '@mui/material/styles';

const basePalette = createTheme().palette;

export interface ChapterColors {
  readonly bg: string;
  readonly border: string;
  readonly accent: string;
}

export const CHAPTER_COLORS: Record<string, ChapterColors> = {
  'chapter-1': { bg: '#EEF2FF', border: '#C7D2FE', accent: '#2E3192' },
  'chapter-2': { bg: '#FFF1F0', border: '#FECDD3', accent: '#F2594B' },
  'chapter-3': { bg: '#F0FDF4', border: '#BBF7D0', accent: '#16A34A' },
  'chapter-4': { bg: '#FFFBEB', border: '#FDE68A', accent: '#D97706' },
  'chapter-5': { bg: '#F0F9FF', border: '#BAE6FD', accent: '#0284C7' },
  'chapter-6': { bg: '#F0FDFA', border: '#99F6E4', accent: '#0D9488' },
  'chapter-7': { bg: '#FFF7ED', border: '#FED7AA', accent: '#EA580C' },
  'chapter-8': { bg: '#FDF4FF', border: '#F5D0FE', accent: '#9333EA' },
};

export interface BonusAccentColors {
  readonly main: string;
  readonly soft: string;
  readonly border: string;
}

export interface FestiveColorPair {
  readonly main: string;
  readonly light: string;
}

export interface FestivePalette {
  readonly mango: FestiveColorPair;
  readonly lagoon: FestiveColorPair;
  readonly raspberry: FestiveColorPair;
  readonly lilac: FestiveColorPair;
}

export const FESTIVE_COLORS: FestivePalette = {
  mango: { main: '#FFA41B', light: '#FFF4E0' },
  lagoon: { main: '#12B5CB', light: '#E0F7FA' },
  raspberry: { main: '#E8467C', light: '#FDE7EF' },
  lilac: { main: '#8B6CF0', light: '#F5F3FF' },
};

export const BONUS_COLORS: Record<
  'hint' | 'undo' | 'hourglass' | 'lock' | 'replay',
  BonusAccentColors
> = {
  hint: { main: '#2E3192', soft: '#EEF2FF', border: '#C7D2FE' },
  undo: { main: '#7E57C2', soft: '#F3EEFA', border: '#D1C4E9' },
  hourglass: { main: '#D97706', soft: '#FEF3C7', border: '#FDE68A' },
  lock: { main: '#F2594B', soft: '#FFF1F0', border: '#FECDD3' },
  replay: { main: '#0D9488', soft: '#F0FDFA', border: '#99F6E4' },
};

export const THEME_META_COLORS = {
  light: '#FDFDF8',
  dark: '#0E111B',
} as const;

declare module '@mui/material/styles' {
  interface CssThemeVariables {
    enabled: true;
  }
  interface Palette {
    chapters: Record<string, ChapterColors>;
    bonuses: Record<'hint' | 'undo' | 'hourglass' | 'lock' | 'replay', BonusAccentColors>;
    festive: FestivePalette;
  }
  interface PaletteOptions {
    chapters?: Record<string, ChapterColors>;
    bonuses?: Record<'hint' | 'undo' | 'hourglass' | 'lock' | 'replay', BonusAccentColors>;
    festive?: FestivePalette;
  }
}

export const palette: PaletteOptions = {
  mode: 'light',
  primary: basePalette.augmentColor({
    color: { main: '#2E3192' },
    name: 'primary',
  }),
  secondary: basePalette.augmentColor({
    color: { main: '#F2594B' },
    name: 'secondary',
  }),
  warning: basePalette.augmentColor({
    color: { main: '#EAB308' },
    name: 'warning',
  }),
  chapters: CHAPTER_COLORS,
  bonuses: BONUS_COLORS,
  festive: FESTIVE_COLORS,
  background: {
    default: '#FDFDF8',
    paper: '#FFFFFF',
  },
  text: {
    primary: '#1A1D20',
    secondary: '#4B5563',
  },
  divider: '#E5E7EB',
};
