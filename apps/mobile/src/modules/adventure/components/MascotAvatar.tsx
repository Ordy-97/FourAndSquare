import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './MascotAvatar.module.scss';

export type MascotExpression = 'neutral' | 'happy' | 'surprised' | 'encouraging';

export interface MascotAvatarProps {
  readonly expression?: MascotExpression;
  readonly size?: number;
  readonly testId?: string;
}

function MascotEyes({ expression }: { readonly expression: MascotExpression }): ReactNode {
  const rx = expression === 'surprised' ? 3.2 : 2.5;
  const ry = expression === 'happy' ? 1.4 : expression === 'surprised' ? 3.4 : 2.7;
  const pupilShift = expression === 'encouraging' ? 0.6 : 0;
  return (
    <g className={styles.mascotEyes}>
      <ellipse cx="16.5" cy="19.5" rx={rx + 1.5} ry={ry + 1.5} fill="var(--fas-mascot-eye)" />
      <ellipse cx="27.5" cy="19.5" rx={rx + 1.5} ry={ry + 1.5} fill="var(--fas-mascot-eye)" />
      <circle cx={16.5 + pupilShift} cy="19.5" r={ry} fill="var(--fas-mascot-pupil)" />
      <circle cx={27.5 + pupilShift} cy="19.5" r={ry} fill="var(--fas-mascot-pupil)" />
    </g>
  );
}

function MascotMouth({ expression }: { readonly expression: MascotExpression }): ReactNode {
  if (expression === 'happy') {
    return (
      <path
        d="M17.5 26.5 Q22 31 26.5 26.5"
        fill="none"
        stroke="var(--fas-mascot-eye)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    );
  }
  if (expression === 'surprised') {
    return <circle cx="22" cy="28" r="2.2" fill="var(--fas-mascot-coral)" />;
  }
  if (expression === 'encouraging') {
    return (
      <path
        d="M18 27 Q22.5 29.5 26.5 26.5"
        fill="none"
        stroke="var(--fas-mascot-gold)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d="M18.5 27.5 H25.5"
      fill="none"
      stroke="var(--fas-mascot-eye)"
      strokeWidth="2"
      strokeLinecap="round"
    />
  );
}

export function MascotAvatar({
  expression = 'neutral',
  size = 44,
  testId = 'mascot-avatar',
}: MascotAvatarProps): ReactNode {
  const moodCls =
    expression === 'happy'
      ? styles.mascotHappy
      : expression === 'surprised'
        ? styles.mascotSurprised
        : '';
  const ringStroke =
    expression === 'happy'
      ? 'var(--fas-mascot-gold)'
      : expression === 'surprised'
        ? 'var(--fas-mascot-coral)'
        : 'var(--fas-mascot-outline)';
  return (
    <Box
      data-testid={testId}
      data-expression={expression}
      className={`${styles.mascotRoot} ${moodCls}`.trim()}
      sx={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
        <circle
          cx="22"
          cy="22"
          r="19"
          fill="var(--fas-mascot-body)"
          stroke={ringStroke}
          strokeWidth="3"
        />
        <MascotEyes expression={expression} />
        <MascotMouth expression={expression} />
      </svg>
    </Box>
  );
}
