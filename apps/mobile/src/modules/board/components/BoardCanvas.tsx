import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { GameState, Point } from '@fourandsquare/game-core';
import type { BoardAnimation, BoardEntranceAnimation } from '../animations/index.js';
import type { BoardIllumination } from '../draw/index.js';
import { resolveTacticalLabelText } from '../draw/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { BoardTourAnchors } from './BoardTourAnchors.js';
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
  readonly pulsingCells?: readonly Point[];
  readonly illumination?: BoardIllumination | null;
  readonly entranceAnimation?: BoardEntranceAnimation;
  readonly stageFading?: boolean;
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

function getActiveTacticalText(
  animations?: readonly BoardAnimation[],
  hasCombo?: boolean,
): string | undefined {
  if (!animations || hasCombo) return undefined;
  const now = Date.now();
  const tactical = animations.find(
    (a): a is Extract<BoardAnimation, { type: 'tactical_label' }> =>
      a.type === 'tactical_label' && now < a.startMs + a.durationMs,
  );
  return tactical ? resolveTacticalLabelText(tactical.labelType) : undefined;
}

function formatPointListAttr(points?: readonly Point[]): string | undefined {
  if (!points || points.length === 0) return undefined;
  return points.map((p) => `${p.row},${p.col}`).join(';');
}

interface BoardWrapperProps {
  readonly entranceAnimation?: BoardEntranceAnimation;
  readonly stageFading?: boolean;
  readonly borderColor: string;
  readonly children: ReactNode;
}

function BoardWrapper({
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
      sx={{
        border: '2px solid',
        borderColor,
        borderRadius: 1,
        p: 0.25,
        display: 'inline-flex',
        position: 'relative',
      }}
    >
      {children}
    </Box>
  );
}

function resolveCanvasAttrs(props: BoardCanvasProps) {
  const comboText = getActiveComboText(props.animations);
  return {
    comboText,
    tacticalText: getActiveTacticalText(props.animations, Boolean(comboText)),
    hintCoord: props.hintPoint ? `${props.hintPoint.row},${props.hintPoint.col}` : undefined,
    pulsingAttr: formatPointListAttr(props.pulsingCells),
    lastAiMoveAttr: props.lastAiMove
      ? `${props.lastAiMove.row},${props.lastAiMove.col}`
      : undefined,
  };
}

export function BoardCanvas(props: BoardCanvasProps): ReactNode {
  const { containerRef, canvasRef, layout, pointer, aids } = useBoardCanvasController(props);
  const borderColor = resolveBorderColor(props.isBonusTurn, props.state.activePlayer);
  const attrs = resolveCanvasAttrs(props);

  return (
    <Box ref={containerRef} sx={CONTAINER_SX}>
      <BoardWrapper
        entranceAnimation={props.entranceAnimation}
        stageFading={props.stageFading}
        borderColor={borderColor}
      >
        <canvas
          ref={canvasRef}
          role="application"
          aria-label="Plateau FourAndSquare"
          data-testid="board-canvas"
          data-combo-indicator={attrs.comboText}
          data-tactical-label={attrs.tacticalText}
          data-pulsing-cells={attrs.pulsingAttr}
          data-last-ai-move={attrs.lastAiMoveAttr}
          data-show-aids={props.showAids ? 'true' : 'false'}
          data-hint-ring={props.hintPoint ? 'true' : undefined}
          data-hint-point={attrs.hintCoord}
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
        <BoardTourAnchors aids={aids} hintPoint={props.hintPoint} layout={layout} />
      </BoardWrapper>
    </Box>
  );
}
