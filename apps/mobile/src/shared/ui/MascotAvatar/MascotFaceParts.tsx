import type { ReactNode } from 'react';
import styles from './MascotAvatar.module.scss';

export type MascotExpression =
  | 'neutral'
  | 'happy'
  | 'encouraging'
  | 'surprised'
  | 'oops'
  | 'thinking'
  | 'lookAt'
  | 'point'
  | 'cheer';

interface EyeSpec {
  readonly rx: number;
  readonly ry: number;
  readonly dx: number;
  readonly dy: number;
}

const EYE_SPECS: Readonly<Record<MascotExpression, EyeSpec>> = {
  neutral: { rx: 2.5, ry: 2.7, dx: 0, dy: 0 },
  happy: { rx: 2.5, ry: 1.4, dx: 0, dy: 0 },
  encouraging: { rx: 2.5, ry: 2.7, dx: 0.7, dy: 0 },
  surprised: { rx: 3.2, ry: 3.4, dx: 0, dy: 0 },
  oops: { rx: 2.6, ry: 2.6, dx: -0.6, dy: 0.4 },
  thinking: { rx: 2.4, ry: 2.4, dx: 0.8, dy: -0.9 },
  lookAt: { rx: 2.5, ry: 2.7, dx: 2.1, dy: 0.5 },
  point: { rx: 2.6, ry: 2.7, dx: 1.8, dy: 0 },
  cheer: { rx: 2.6, ry: 1.5, dx: 0, dy: -0.4 },
};

const MOUTH_PATHS: Readonly<Partial<Record<MascotExpression, { d: string; stroke: string }>>> = {
  happy: { d: 'M17 26.5 Q22 31.5 27 26.5', stroke: 'var(--fas-mascot-eye)' },
  encouraging: { d: 'M18 27 Q22.5 29.8 26.5 26.5', stroke: 'var(--fas-mascot-gold)' },
  oops: { d: 'M18 28.2 Q20 26.6 22 28.2 Q24 29.8 26 28.2', stroke: 'var(--fas-mascot-coral)' },
  thinking: { d: 'M19.5 28 H25.5', stroke: 'var(--fas-mascot-gold)' },
  neutral: { d: 'M18.5 27.5 H25.5', stroke: 'var(--fas-mascot-eye)' },
  lookAt: { d: 'M19.5 27.2 Q23 28.5 26.5 26.8', stroke: 'var(--fas-mascot-eye)' },
  point: { d: 'M18.5 26.8 Q22.5 30.2 26.5 26.8', stroke: 'var(--fas-mascot-eye)' },
  cheer: { d: 'M16.5 25.5 Q22 32.5 27.5 25.5', stroke: 'var(--fas-mascot-gold)' },
};

export function MascotBrows({ expression }: { readonly expression: MascotExpression }): ReactNode {
  if (expression === 'oops') {
    return (
      <g stroke="var(--fas-mascot-eye)" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M13 15.2 L19 13.6" />
        <path d="M25 13.6 L31 15.2" />
      </g>
    );
  }
  if (expression === 'thinking') {
    return (
      <g stroke="var(--fas-mascot-eye)" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M13.5 14.5 H19" />
        <path d="M25 13.2 Q28 11.8 31 13.5" />
      </g>
    );
  }
  return null;
}

export function MascotEyes({ expression }: { readonly expression: MascotExpression }): ReactNode {
  const spec = EYE_SPECS[expression];
  return (
    <g className={styles.mascotEyes}>
      <ellipse
        cx="16.5"
        cy="19.5"
        rx={spec.rx + 1.5}
        ry={spec.ry + 1.5}
        fill="var(--fas-mascot-eye)"
      />
      <ellipse
        cx="27.5"
        cy="19.5"
        rx={spec.rx + 1.5}
        ry={spec.ry + 1.5}
        fill="var(--fas-mascot-eye)"
      />
      <circle cx={16.5 + spec.dx} cy={19.5 + spec.dy} r={spec.ry} fill="var(--fas-mascot-pupil)" />
      <circle cx={27.5 + spec.dx} cy={19.5 + spec.dy} r={spec.ry} fill="var(--fas-mascot-pupil)" />
    </g>
  );
}

export function MascotCheeks({ expression }: { readonly expression: MascotExpression }): ReactNode {
  const show =
    expression === 'happy' ||
    expression === 'encouraging' ||
    expression === 'oops' ||
    expression === 'cheer';
  if (!show) return null;
  return (
    <g fill="var(--fas-mascot-blush)">
      <ellipse cx="12.5" cy="24.5" rx="2.4" ry="1.4" />
      <ellipse cx="31.5" cy="24.5" rx="2.4" ry="1.4" />
    </g>
  );
}

export function MascotMouth({ expression }: { readonly expression: MascotExpression }): ReactNode {
  if (expression === 'surprised') {
    return <circle cx="22" cy="28" r="2.3" fill="var(--fas-mascot-coral)" />;
  }
  const spec = MOUTH_PATHS[expression] ?? {
    d: 'M18.5 27.5 H25.5',
    stroke: 'var(--fas-mascot-eye)',
  };
  return (
    <path d={spec.d} fill="none" stroke={spec.stroke} strokeWidth="2.2" strokeLinecap="round" />
  );
}
