import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

export interface CornerstoneIconProps {
  readonly size?: number;
  readonly halo?: boolean;
}

const HALO_BG =
  'radial-gradient(circle, color-mix(in srgb, var(--mui-palette-festive-mango-main) 46%, var(--mui-palette-festive-mango-light)) 0%, color-mix(in srgb, var(--mui-palette-festive-mango-main) 28%, transparent) 68%, transparent 100%)';
const HALO_SHADOW =
  '0 4px 16px color-mix(in srgb, var(--mui-palette-festive-mango-main) 55%, transparent)';

function CornerstoneSvg({ size }: { readonly size: number }): ReactNode {
  return (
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
        fill="var(--mui-palette-background-default)"
        stroke="var(--mui-palette-text-primary)"
        strokeWidth="1.9"
      />
      <circle cx="5" cy="5" r="2.5" fill="var(--mui-palette-festive-mango-main)" />
      <circle cx="19" cy="5" r="2.5" fill="var(--mui-palette-festive-mango-main)" />
      <circle cx="5" cy="19" r="2.5" fill="var(--mui-palette-festive-mango-main)" />
      <circle cx="19" cy="19" r="2.5" fill="var(--mui-palette-festive-mango-main)" />
    </Box>
  );
}

export function CornerstoneIcon({ size = 18, halo = false }: CornerstoneIconProps): ReactNode {
  if (!halo) return <CornerstoneSvg size={size} />;
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size + 20,
        height: size + 20,
        borderRadius: '50%',
        background: HALO_BG,
        boxShadow: HALO_SHADOW,
      }}
    >
      <CornerstoneSvg size={size} />
    </Box>
  );
}
