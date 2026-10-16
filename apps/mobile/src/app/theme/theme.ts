import { createTheme } from '@mui/material/styles';
import { palette } from './palette.js';
import { typography } from './typography.js';
import { components } from './components.js';

export const theme = createTheme({
  cssVariables: true,
  palette,
  typography,
  shape: {
    borderRadius: 14,
  },
  components,
});
