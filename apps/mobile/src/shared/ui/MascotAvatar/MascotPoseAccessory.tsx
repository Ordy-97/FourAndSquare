import type { ReactNode } from 'react';
import type { MascotExpression } from './MascotFaceParts.js';

function PointAccessory(): ReactNode {
  return (
    <g data-testid="mascot-pose-point">
      <path
        d="M35.5 24.5 L42.5 24.5"
        stroke="var(--fas-mascot-gold)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M39.5 21.5 L43 24.5 L39.5 27.5"
        fill="none"
        stroke="var(--fas-mascot-outline)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function CheerAccessory(): ReactNode {
  return (
    <g data-testid="mascot-pose-cheer" fill="var(--fas-mascot-gold)">
      <path d="M5.5 11 L7 7.5 L8.5 11 L12 12.5 L8.5 14 L7 17.5 L5.5 14 L2 12.5 Z" />
      <path d="M36 9.5 L37.2 6.8 L38.4 9.5 L41.2 10.7 L38.4 11.9 L37.2 14.6 L36 11.9 L33.2 10.7 Z" />
    </g>
  );
}

function LookAtAccessory(): ReactNode {
  return (
    <g
      data-testid="mascot-pose-lookat"
      stroke="var(--fas-mascot-gold)"
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
    >
      <path d="M39.5 14.5 L42.5 12" />
      <path d="M40.5 19.5 L43.2 19" />
    </g>
  );
}

export function MascotPoseAccessory({
  expression,
}: {
  readonly expression: MascotExpression;
}): ReactNode {
  if (expression === 'point') return <PointAccessory />;
  if (expression === 'cheer') return <CheerAccessory />;
  if (expression === 'lookAt') return <LookAtAccessory />;
  return null;
}
