import type { PaletteOptions } from '@mui/material/styles';
import type { BonusAccentColors, ChapterColors, FestivePalette } from './palette.js';

export const CHAPTER_COLORS_DARK: Record<string, ChapterColors> = {
  'chapter-1': { bg: '#131730', border: '#2A3266', accent: '#818CF8' },
  'chapter-2': { bg: '#221419', border: '#592832', accent: '#FF7265' },
  'chapter-3': { bg: '#101F18', border: '#1F4D37', accent: '#34D399' },
  'chapter-4': { bg: '#211B10', border: '#543E1A', accent: '#FBBF24' },
  'chapter-5': { bg: '#0F1C28', border: '#1E4666', accent: '#38BDF8' },
  'chapter-6': { bg: '#0E1F20', border: '#1A4B4E', accent: '#2DD4BF' },
  'chapter-7': { bg: '#241810', border: '#5C331A', accent: '#FB923C' },
  'chapter-8': { bg: '#1D1428', border: '#4A2866', accent: '#C084FC' },
};

export const BONUS_COLORS_DARK: Record<
  'hint' | 'undo' | 'hourglass' | 'lock' | 'replay',
  BonusAccentColors
> = {
  hint: { main: '#818CF8', soft: '#1B2042', border: '#394385' },
  undo: { main: '#B794F4', soft: '#231A38', border: '#4E3978' },
  hourglass: { main: '#FBBF24', soft: '#292010', border: '#61481B' },
  lock: { main: '#FF7265', soft: '#2C1719', border: '#6B2C32' },
  replay: { main: '#2DD4BF', soft: '#102626', border: '#1F5959' },
};

export const FESTIVE_COLORS_DARK: FestivePalette = {
  mango: { main: '#FFB647', light: '#2E2210' },
  lagoon: { main: '#26C6DA', light: '#0E262B' },
  raspberry: { main: '#F06292', light: '#2E1420' },
  lilac: { main: '#A78BFA', light: '#1E1833' },
};

export const darkPalette: PaletteOptions = {
  mode: 'dark',
  primary: {
    main: '#6E78FF',
    light: '#99A1FF',
    dark: '#4B54CC',
    contrastText: '#0B0E1A',
  },
  secondary: {
    main: '#FF7265',
    light: '#FF9B91',
    dark: '#C94438',
    contrastText: '#1F0705',
  },
  warning: {
    main: '#FACC15',
    light: '#FDE047',
    dark: '#CA8A04',
    contrastText: '#1C1500',
  },
  success: {
    main: '#34D399',
  },
  error: {
    main: '#F87171',
  },
  info: {
    main: '#38BDF8',
  },
  chapters: CHAPTER_COLORS_DARK,
  bonuses: BONUS_COLORS_DARK,
  festive: FESTIVE_COLORS_DARK,
  background: {
    default: '#0E111B',
    paper: '#171C2B',
  },
  text: {
    primary: '#F3F5FA',
    secondary: '#A6B0C7',
  },
  divider: '#2A3147',
};
