import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { GameState, Point } from '@fourandsquare/game-core';
import type { BoardAnimation, BoardEntranceAnimation } from '../animations/index.js';
import type { BoardIllumination } from '../draw/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { useBoardCanvasController } from './useBoardCanvasController.js';
import styles from './BoardEntrance.module.scss';

export interface BoardCanvasProps {
  readonly state: GameState;
  readonly onPlay: (point: Point) => void;
  readonly showAids?: boolean;
  readonly onLayoutChange?: (layout: BoardLayout) => void;
  readonly animations?: readonly BoardAnimation[];
  readonly disabled?: boolean;
  readonly isBonusTurn?: boolean;
  readonly lastAiMove?: Point | null;
  readonly hintPoint?: Point | null;
  readonly illumination?: BoardIllumination | null;
  readonly entranceAnimation?: BoardEntranceAnimation;
}

const CONTAINER_SX = {
  width: '100%',
  height: '100%',
  flex: 1,
  minHeight: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  touchAction: 'none',
  userSelect: 'none',
} as const;

function resolveBorderColor(isBonusTurn?: boolean, activePlayer?: string): string {
  if (!isBonusTurn) return 'transparent';
  return activePlayer === 'player1' ? 'primary.main' : 'secondary.main';
}

function getActiveComboText(animations?: readonly BoardAnimation[]): string | undefined {
  if (!animations) return undefined;
  const now = Date.now();
  const combo = animations.find(
    (a): a is Extract<BoardAnimation, { type: 'combo_indicator' }> =>
      a.type === 'combo_indicator' && now < a.startMs + a.durationMs,
  );
  return combo ? `Combo x${combo.count}` : undefined;
}

export function BoardCanvas(props: BoardCanvasProps): ReactNode {
  const { containerRef, canvasRef, layout, pointer } = useBoardCanvasController(props);
  const borderColor = resolveBorderColor(props.isBonusTurn, props.state.activePlayer);
  const entranceClass = props.entranceAnimation ? styles[props.entranceAnimation] : undefined;
  const comboText = getActiveComboText(props.animations);

  return (
    <Box ref={containerRef} sx={CONTAINER_SX}>
      <Box
        data-testid="board-wrapper"
        data-entrance-animation={props.entranceAnimation}
        className={entranceClass}
        sx={{ border: '2px solid', borderColor, borderRadius: 1, p: 0.25, display: 'inline-flex' }}
      >
        <canvas
          ref={canvasRef}
          role="application"
          aria-label="Plateau FourAndSquare"
          data-testid="board-canvas"
          data-combo-indicator={comboText}
          data-show-aids={props.showAids ? 'true' : 'false'}
          data-hint-ring={props.hintPoint ? 'true' : undefined}
          data-hint-point={
            props.hintPoint ? `${props.hintPoint.row},${props.hintPoint.col}` : undefined
          }
          style={{
            width: `${layout.width}px`,
            height: `${layout.height}px`,
            display: 'block',
            cursor: props.disabled ? 'not-allowed' : 'pointer',
          }}
          onPointerDown={pointer.onDown}
          onPointerMove={pointer.onMove}
          onPointerUp={pointer.onUp}
          onPointerCancel={pointer.onCancel}
        />
      </Box>
    </Box>
  );
}
