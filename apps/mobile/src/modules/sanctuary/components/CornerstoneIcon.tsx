import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

export interface CornerstoneIconProps {
  readonly size?: number;
  readonly halo?: boolean;
}

const HALO_SX = {
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  p: '7px',
  background: 'radial-gradient(circle, var(--mui-palette-festive-mango-light) 0%, transparent 72%)',
} as const;

export function CornerstoneIcon({ size = 18, halo = false }: CornerstoneIconProps): ReactNode {
  const svg = (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      sx={{ display: 'block', flexShrink: 0 }}
    >
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="15"
        rx="2.5"
        fill="var(--mui-palette-background-paper)"
        stroke="var(--mui-palette-text-secondary)"
        strokeWidth="1.6"
      />
      <circle cx="5" cy="5" r="2.3" fill="var(--mui-palette-festive-mango-main)" />
      <circle cx="19" cy="5" r="2.3" fill="var(--mui-palette-festive-mango-main)" />
      <circle cx="5" cy="19" r="2.3" fill="var(--mui-palette-festive-mango-main)" />
      <circle cx="19" cy="19" r="2.3" fill="var(--mui-palette-festive-mango-main)" />
    </Box>
  );

  if (!halo) return svg;
  return <Box sx={HALO_SX}>{svg}</Box>;
}
