import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { BoardEntranceAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import styles from './BoardEntrance.module.scss';

function resolveContainerTouchAction(overflowX: boolean, overflowY: boolean): string {
  if (overflowX && overflowY) return 'pan-x pan-y';
  if (overflowY) return 'pan-y';
  if (overflowX) return 'pan-x';
  return 'none';
}

export function resolveBorderColor(isBonusTurn?: boolean, activePlayer?: string): string {
  if (!isBonusTurn) return 'transparent';
  return activePlayer === 'player1' ? 'primary.main' : 'secondary.main';
}

export function computeContainerMeta(w: number, h: number, layout: BoardLayout) {
  const overflowX = w > 0 && layout.width > w;
  const overflowY = h > 0 && layout.height > h;
  const scrollable = overflowX || overflowY;
  return { scrollable, touchAction: resolveContainerTouchAction(overflowX, overflowY) };
}

interface BoardWrapperProps {
  readonly entranceAnimation?: BoardEntranceAnimation;
  readonly stageFading?: boolean;
  readonly borderColor: string;
  readonly children: ReactNode;
}

const WRAPPER_BOX_SX = {
  border: '2px solid',
  borderRadius: 1,
  p: 0.25,
  display: 'inline-flex',
  position: 'relative',
  margin: 'auto',
  flexShrink: 0,
} as const;

export function BoardWrapper({
  entranceAnimation,
  stageFading,
  borderColor,
  children,
}: BoardWrapperProps): ReactNode {
  const entranceClass = entranceAnimation ? styles[entranceAnimation] : '';
  const fadeClass = stageFading ? styles.stageFading : '';
  const wrapperClass = [styles.stageTransition, entranceClass, fadeClass].filter(Boolean).join(' ');
  return (
    <Box
      data-testid="board-wrapper"
      data-entrance-animation={entranceAnimation}
      className={wrapperClass || undefined}
      sx={{ ...WRAPPER_BOX_SX, borderColor }}
    >
      {children}
    </Box>
  );
}
