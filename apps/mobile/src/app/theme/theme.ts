import { createTheme } from '@mui/material/styles';
import { palette } from './palette.js';
import { darkPalette } from './darkPalette.js';
import { typography } from './typography.js';
import { components } from './components.js';

export const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-theme',
  },
  colorSchemes: {
    light: { palette },
    dark: { palette: darkPalette },
  },
  typography,
  shape: {
    borderRadius: 14,
  },
  components,
});
