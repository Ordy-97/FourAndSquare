import { createTheme } from '@mui/material/styles';
import type { PaletteOptions } from '@mui/material/styles';

const basePalette = createTheme().palette;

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
