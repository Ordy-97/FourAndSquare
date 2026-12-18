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
import { useActiveMascotAccessory } from './mascotAccessoryBridge.js';
import { MascotPoseAccessory } from './MascotPoseAccessory.js';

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
  lookAt: styles.mascotLookAt,
  point: styles.mascotPoint,
  cheer: styles.mascotCheer,
};

const RING_STROKE: Readonly<Record<MascotExpression, string>> = {
  neutral: 'var(--fas-mascot-outline)',
  encouraging: 'var(--fas-mascot-outline)',
  happy: 'var(--fas-mascot-gold)',
  thinking: 'var(--fas-mascot-gold)',
  surprised: 'var(--fas-mascot-coral)',
  oops: 'var(--fas-mascot-coral)',
  lookAt: 'var(--fas-mascot-outline)',
  point: 'var(--fas-mascot-gold)',
  cheer: 'var(--fas-mascot-gold)',
};

function MascotAccessoryPin({
  assetUrl,
  size,
}: {
  readonly assetUrl: string;
  readonly size: number;
}): ReactNode {
  const pinSize = Math.max(16, Math.round(size * 0.42));
  return (
    <Box
      component="img"
      src={assetUrl}
      alt=""
      data-testid="mascot-equipped-accessory"
      sx={{
        position: 'absolute',
        top: -3,
        right: -3,
        width: pinSize,
        height: pinSize,
        borderRadius: '50%',
        bgcolor: 'background.paper',
        border: '1.5px solid var(--fas-mascot-gold)',
        p: '1px',
        pointerEvents: 'none',
      }}
    />
  );
}

function MascotFaceSvg({
  size,
  expression,
  ringStroke,
}: {
  readonly size: number;
  readonly expression: MascotExpression;
  readonly ringStroke: string;
}): ReactNode {
  return (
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
      <MascotPoseAccessory expression={expression} />
    </svg>
  );
}

export function MascotAvatar({
  expression = 'neutral',
  size = 44,
  testId = 'mascot-avatar',
}: MascotAvatarProps): ReactNode {
  const moodCls = MOOD_CLASS[expression] ?? '';
  const ringStroke = RING_STROKE[expression];
  const accessory = useActiveMascotAccessory();
  return (
    <Box
      data-testid={testId}
      data-expression={expression}
      data-accessory={accessory?.id}
      className={`${styles.mascotRoot} ${moodCls}`.trim()}
      sx={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        flexShrink: 0,
      }}
    >
      <MascotFaceSvg size={size} expression={expression} ringStroke={ringStroke} />
      {accessory && <MascotAccessoryPin assetUrl={accessory.assetUrl} size={size} />}
    </Box>
  );
}
