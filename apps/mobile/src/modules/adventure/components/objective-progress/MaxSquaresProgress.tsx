import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SquareRoundedIcon from '@mui/icons-material/SquareRounded';

export interface MaxSquaresProgressProps {
  readonly p1: number;
  readonly p2: number;
}

export function MaxSquaresProgress({ p1, p2 }: MaxSquaresProgressProps): ReactNode {
  const diff = p1 - p2;
  const diffLabel = diff > 0 ? `+${diff}` : `${diff}`;
  const diffColor = diff > 0 ? 'primary.main' : diff < 0 ? 'secondary.main' : 'text.secondary';

  return (
    <Box
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}
      data-testid="objective-max-squares"
    >
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, color: 'primary.main' }}>
        <SquareRoundedIcon sx={{ fontSize: '0.95rem' }} />
        <Typography variant="caption" sx={{ fontWeight: 800 }} data-testid="objective-max-p1">
          {p1}
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700 }}>
        –
      </Typography>
      <Box
        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, color: 'secondary.main' }}
      >
        <SquareRoundedIcon sx={{ fontSize: '0.95rem' }} />
        <Typography variant="caption" sx={{ fontWeight: 800 }} data-testid="objective-max-p2">
          {p2}
        </Typography>
      </Box>
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, color: diffColor, ml: 0.25 }}
        data-testid="objective-max-diff"
      >
        ({diffLabel})
      </Typography>
    </Box>
  );
}
