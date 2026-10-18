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
  readonly banner?: ReactNode;
}

export function BoardCanvas(props: BoardCanvasProps): ReactNode {
  const { containerRef, canvasRef, layout, pointer } = useBoardCanvasController(props);

  return (
    <Box
      ref={containerRef}
      sx={{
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
      }}
    >
      <canvas
        ref={canvasRef}
        role="application"
        aria-label="Plateau FourAndSquare"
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
      {props.banner}
    </Box>
  );
}
