import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import type { SxProps, Theme } from '@mui/material/styles';

interface ColorSwatchProps {
  readonly name: string;
  readonly hex: string;
  readonly bgValue: string;
  readonly textValue: string;
}

const paperSx: SxProps<Theme> = {
  p: 1.5,
  borderRadius: 2,
  border: '1px solid var(--mui-palette-divider)',
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  bgcolor: 'background.paper',
};

export function ColorSwatch({ name, hex, bgValue, textValue }: ColorSwatchProps): ReactNode {
  return (
    <Paper elevation={0} sx={paperSx}>
      <Box
        sx={{
          height: 48,
          borderRadius: 1.5,
          bgcolor: bgValue,
          color: textValue,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--mui-palette-divider)',
        }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: textValue }}>
          Aa 123
        </Typography>
      </Box>
      <Box>
        <Typography
          variant="caption"
          sx={{ fontWeight: 600, display: 'block', color: 'text.primary' }}
        >
          {name}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
          {hex}
        </Typography>
      </Box>
    </Paper>
  );
}
