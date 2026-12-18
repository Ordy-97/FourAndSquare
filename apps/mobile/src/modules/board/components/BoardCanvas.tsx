import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { GameState, Point } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useCosmeticsStore } from '../../cosmetics/index.js';
import type { BoardAnimation, BoardEntranceAnimation } from '../animations/index.js';
import type { BoardIllumination } from '../draw/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { resolveCanvasAttrs } from './boardCanvasAttrs.js';
import { BoardWrapper, computeContainerMeta, resolveBorderColor } from './BoardCanvasParts.js';
import { BoardTourAnchors } from './BoardTourAnchors.js';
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
  readonly hintSquare?: readonly Point[] | null;
  readonly pulsingCells?: readonly Point[];
  readonly pendingPoints?: readonly Point[];
  readonly illumination?: BoardIllumination | null;
  readonly entranceAnimation?: BoardEntranceAnimation;
  readonly stageFading?: boolean;
  readonly suppressCanvasTacticalLabel?: boolean;
}

const BASE_CONTAINER_SX = {
  width: '100%',
  height: '100%',
  flex: 1,
  minHeight: 0,
  display: 'flex',
  position: 'relative',
  userSelect: 'none',
} as const;

const canvasStyle = (layout: BoardLayout, disabled?: boolean) => ({
  width: `${layout.width}px`,
  height: `${layout.height}px`,
  display: 'block',
  cursor: disabled ? 'not-allowed' : 'pointer',
});

function buildCanvasDataAttrs(layout: BoardLayout, props: BoardCanvasProps) {
  const attrs = resolveCanvasAttrs(props);
  return {
    'data-testid': 'board-canvas',
    'data-cell-size': Math.round(layout.cellSize),
    'data-combo-indicator': attrs.comboText,
    'data-square-size-label': attrs.squareSizeText,
    'data-tactical-label': attrs.tacticalText,
    'data-reaction-kind': attrs.reactionKind,
    'data-reaction-label': attrs.reactionLabel,
    'data-pulsing-cells': attrs.pulsingAttr,
    'data-pending-points': attrs.pendingAttr,
    'data-last-ai-move': attrs.lastAiMoveAttr,
    'data-show-aids': props.showAids ? 'true' : 'false',
    'data-hint-ring': props.hintPoint ? 'true' : undefined,
    'data-hint-point': attrs.hintCoord,
    'data-hint-square': attrs.hintSquareAttr,
  };
}

export function BoardCanvas(props: BoardCanvasProps): ReactNode {
  const { containerRef, canvasRef, layout, containerSize, pointer, aids } =
    useBoardCanvasController(props);
  const gridThemeId = useCosmeticsStore((s) => s.data.equipped.gridTheme);
  const borderColor = resolveBorderColor(props.isBonusTurn, props.state.activePlayer);
  const meta = computeContainerMeta(containerSize.width, containerSize.height, layout);
  const dataAttrs = buildCanvasDataAttrs(layout, props);

  return (
    <Box
      ref={containerRef}
      data-board-scrollable={meta.scrollable ? 'true' : undefined}
      data-grid-theme={isFeatureEnabled('cosmetics') ? (gridThemeId ?? undefined) : undefined}
      sx={{
        ...BASE_CONTAINER_SX,
        overflow: meta.scrollable ? 'auto' : 'visible',
        touchAction: meta.touchAction,
      }}
    >
      <BoardWrapper
        entranceAnimation={props.entranceAnimation}
        stageFading={props.stageFading}
        borderColor={borderColor}
      >
        <canvas
          ref={canvasRef}
          role="application"
          aria-label="Plateau FourAndSquare"
          {...dataAttrs}
          style={canvasStyle(layout, props.disabled)}
          onPointerDown={pointer.onDown}
          onPointerMove={pointer.onMove}
          onPointerUp={pointer.onUp}
          onPointerCancel={pointer.onCancel}
        />
        <BoardTourAnchors aids={aids} hintPoint={props.hintPoint} layout={layout} />
      </BoardWrapper>
    </Box>
  );
}
