import type { ReactNode } from 'react';
import type { ChestKind } from '../config/index.js';

export interface ChestArtProps {
  readonly kind: ChestKind;
  readonly size?: number;
  readonly open?: boolean;
  readonly className?: string;
}

interface ChestPalette {
  readonly main: string;
  readonly dark: string;
  readonly light: string;
  readonly strap: string;
  readonly accent?: string;
}

const CHEST_PALETTES: Readonly<Record<ChestKind, ChestPalette>> = {
  bois: {
    main: 'var(--fas-chest-wood-main)',
    dark: 'var(--fas-chest-wood-dark)',
    light: 'var(--fas-chest-wood-light)',
    strap: 'var(--fas-chest-wood-strap)',
  },
  argent: {
    main: 'var(--fas-chest-silver-main)',
    dark: 'var(--fas-chest-silver-dark)',
    light: 'var(--fas-chest-silver-light)',
    strap: 'var(--fas-chest-silver-strap)',
  },
  or: {
    main: 'var(--fas-chest-gold-main)',
    dark: 'var(--fas-chest-gold-dark)',
    light: 'var(--fas-chest-gold-light)',
    strap: 'var(--fas-chest-gold-strap)',
  },
  etoile: {
    main: 'var(--fas-chest-star-main)',
    dark: 'var(--fas-chest-star-dark)',
    light: 'var(--fas-chest-star-light)',
    strap: 'var(--fas-chest-star-dark)',
    accent: 'var(--fas-chest-star-accent)',
  },
};

function ChestStarAccent(): ReactNode {
  return (
    <g fill="var(--fas-chest-star-accent)">
      <path d="M18 22l1.4 2.8 3.1.4-2.2 2.2.5 3.1-2.8-1.5-2.8 1.5.5-3.1-2.2-2.2 3.1-.4L18 22z" />
      <circle cx="46" cy="24" r="2" />
      <circle cx="24" cy="40" r="1.4" />
    </g>
  );
}

function ChestLid({
  palette,
  open,
  isStar,
}: {
  readonly palette: ChestPalette;
  readonly open: boolean;
  readonly isStar: boolean;
}): ReactNode {
  const transform = open ? 'translate(0 -12) rotate(-14 32 28)' : undefined;
  return (
    <g transform={transform}>
      <path
        d="M8 29V20c0-6.6 5.4-12 12-12h24c6.6 0 12 5.4 12 12v9H8z"
        fill={palette.main}
        stroke={palette.dark}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M12 20c0-4.4 3.6-8 8-8h24c4.4 0 8 3.6 8 8v2H12v-2z"
        fill={palette.light}
        opacity="0.55"
      />
      <rect x="18" y="8" width="6" height="21" fill={palette.strap} opacity="0.85" />
      <rect x="40" y="8" width="6" height="21" fill={palette.strap} opacity="0.85" />
      {isStar ? <ChestStarAccent /> : null}
    </g>
  );
}

function ChestBody({ palette }: { readonly palette: ChestPalette }): ReactNode {
  return (
    <g>
      <rect
        x="8"
        y="29"
        width="48"
        height="26"
        rx="6"
        fill={palette.main}
        stroke={palette.dark}
        strokeWidth="3"
      />
      <line
        x1="10"
        y1="42"
        x2="54"
        y2="42"
        stroke={palette.dark}
        strokeWidth="1.5"
        opacity="0.35"
      />
      <rect x="18" y="29" width="6" height="26" fill={palette.strap} opacity="0.85" />
      <rect x="40" y="29" width="6" height="26" fill={palette.strap} opacity="0.85" />
      <rect
        x="26"
        y="24"
        width="12"
        height="14"
        rx="3"
        fill="var(--fas-chest-lock-gold)"
        stroke={palette.dark}
        strokeWidth="2.5"
      />
      <circle cx="32" cy="29.5" r="2.1" fill="var(--fas-chest-lock-hole)" />
      <path d="M31 30.5h2l.6 4.2h-3.2l.6-4.2z" fill="var(--fas-chest-lock-hole)" />
    </g>
  );
}

export function ChestArt({ kind, size = 48, open = false, className }: ChestArtProps): ReactNode {
  const palette = CHEST_PALETTES[kind];
  const isStar = kind === 'etoile';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      data-testid={`chest-art-${kind}`}
      data-chest-open={open ? 'true' : 'false'}
    >
      {open ? <ellipse cx="32" cy="28" rx="22" ry="12" fill="var(--fas-chest-halo)" /> : null}
      <ChestBody palette={palette} />
      <ChestLid palette={palette} open={open} isStar={isStar} />
    </svg>
  );
}
