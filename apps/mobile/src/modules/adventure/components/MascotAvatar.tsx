import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './MascotAvatar.module.scss';
import {
  MascotBrows,
  MascotCheeks,
  MascotEyes,
  MascotMouth,
  type MascotExpression,
} from './MascotFaceParts.js';

export type { MascotExpression };

export interface MascotAvatarProps {
  readonly expression?: MascotExpression;
  readonly size?: number;
  readonly testId?: string;
}

const MOOD_CLASS: Readonly<Record<MascotExpression, string | undefined>> = {
  neutral: undefined,
  happy: styles.mascotHappy,
  surprised: styles.mascotSurprised,
  oops: styles.mascotOops,
  thinking: styles.mascotThinking,
  encouraging: styles.mascotEncouraging,
};

const RING_STROKE: Readonly<Record<MascotExpression, string>> = {
  neutral: 'var(--fas-mascot-outline)',
  encouraging: 'var(--fas-mascot-outline)',
  happy: 'var(--fas-mascot-gold)',
  thinking: 'var(--fas-mascot-gold)',
  surprised: 'var(--fas-mascot-coral)',
  oops: 'var(--fas-mascot-coral)',
};

export function MascotAvatar({
  expression = 'neutral',
  size = 44,
  testId = 'mascot-avatar',
}: MascotAvatarProps): ReactNode {
  const moodCls = MOOD_CLASS[expression] ?? '';
  const ringStroke = RING_STROKE[expression];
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
        <MascotBrows expression={expression} />
        <MascotCheeks expression={expression} />
        <MascotEyes expression={expression} />
        <MascotMouth expression={expression} />
      </svg>
    </Box>
  );
}
