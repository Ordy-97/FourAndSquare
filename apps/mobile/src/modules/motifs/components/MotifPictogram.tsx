import type { ReactNode } from 'react';
import type { MotifId } from '@fourandsquare/game-core';

export interface MotifPictogramProps {
  readonly motifId: MotifId;
  readonly filled?: boolean;
  readonly size?: number;
}

const MOTIF_RENDERERS: Readonly<Record<MotifId, (w: number) => ReactNode>> = {
  nested: (w) => (
    <>
      <rect x={3} y={3} width={18} height={18} rx={2} strokeWidth={w} />
      <rect x={8} y={8} width={8} height={8} rx={1} strokeWidth={w} />
    </>
  ),
  fork: (w) => (
    <>
      <circle cx={6} cy={6} r={2} fill="currentColor" />
      <circle cx={18} cy={6} r={2} fill="currentColor" />
      <circle cx={12} cy={12} r={2.4} fill="currentColor" />
      <path d="M6 6 L12 12 L18 6 M12 12 L12 19" strokeWidth={w} />
    </>
  ),
  chain: (w) => (
    <>
      <rect x={3} y={5} width={6} height={6} rx={1} strokeWidth={w} />
      <rect x={9} y={5} width={6} height={6} rx={1} strokeWidth={w} />
      <rect x={15} y={13} width={6} height={6} rx={1} strokeWidth={w} />
    </>
  ),
  giant: (w) => (
    <>
      <rect x={3} y={3} width={18} height={18} rx={2} strokeWidth={w + 0.3} />
      <circle cx={3} cy={3} r={1.8} fill="currentColor" />
      <circle cx={21} cy={3} r={1.8} fill="currentColor" />
      <circle cx={3} cy={21} r={1.8} fill="currentColor" />
      <circle cx={21} cy={21} r={1.8} fill="currentColor" />
    </>
  ),
  wall: (w) => <path d="M4 5 V19 M10 5 V19 M16 5 V19 M4 12 H20" strokeWidth={w} />,
  cool: (w) => (
    <>
      <circle cx={12} cy={12} r={8} strokeWidth={w} />
      <path d="M8.5 12.5 L11 15 L15.5 9.5" strokeWidth={w} />
    </>
  ),
  gold: () => (
    <>
      <circle cx={7} cy={15} r={2.5} fill="currentColor" />
      <circle cx={12} cy={8} r={2.5} fill="currentColor" />
      <circle cx={17} cy={15} r={2.5} fill="currentColor" />
    </>
  ),
  comeback: (w) => <path d="M4 17 L10 12 L14 14 L20 6 M15 6 H20 V11" strokeWidth={w} />,
};

export function MotifPictogram({
  motifId,
  filled = false,
  size = 20,
}: MotifPictogramProps): ReactNode {
  const strokeW = filled ? 2.2 : 1.7;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'rgb(var(--mui-palette-warning-mainChannel) / 0.16)' : 'none'}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {MOTIF_RENDERERS[motifId](strokeW)}
    </svg>
  );
}
