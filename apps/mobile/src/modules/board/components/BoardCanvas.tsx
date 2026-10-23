import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { GameState, Point } from '@fourandsquare/game-core';
import type { BoardAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { useBoardCanvasController } from './useBoardCanvasController.js';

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

export function BoardCanvas(props: BoardCanvasProps): ReactNode {
  const { containerRef, canvasRef, layout, pointer } = useBoardCanvasController(props);
  const isP1 = props.state.activePlayer === 'player1';
  const playerColor = isP1 ? 'primary.main' : 'secondary.main';

  return (
    <Box ref={containerRef} sx={CONTAINER_SX}>
      <Box
        data-testid="board-wrapper"
        sx={{
          border: '2px solid',
          borderColor: props.isBonusTurn ? playerColor : 'transparent',
          borderRadius: 1,
          p: 0.25,
          display: 'inline-flex',
        }}
      >
        <canvas
          ref={canvasRef}
          role="application"
          aria-label="Plateau FourAndSquare"
          data-testid="board-canvas"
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
