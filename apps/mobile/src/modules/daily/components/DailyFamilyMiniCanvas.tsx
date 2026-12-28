import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import {
  createGame,
  parseLevelConfig,
  type DailyFamilyId,
  type GameState,
  type LevelConfigInput,
} from '@fourandsquare/game-core';
import { calculateLayout, renderBoard, useBoardPalette } from '../../board/index.js';

const CANVAS_SIZE = 144;
const BASE_DEMO = { nbRow: 3, nbCol: 3, only: true, iaLevel: 0, totalPoint: 2, coups: 4 };
const CORNER_3 = [
  { point: { row: 0, col: 0 }, player: 'player1' as const },
  { point: { row: 0, col: 1 }, player: 'player1' as const },
  { point: { row: 1, col: 0 }, player: 'player1' as const },
];
const BIG_CORNERS = [
  { point: { row: 0, col: 0 }, player: 'player1' as const },
  { point: { row: 0, col: 2 }, player: 'player1' as const },
  { point: { row: 2, col: 0 }, player: 'player1' as const },
  { point: { row: 2, col: 2 }, player: 'player1' as const },
];

const DEMO_CONFIGS: Readonly<Record<DailyFamilyId, LevelConfigInput>> = {
  classicTight: {
    ...BASE_DEMO,
    preList: [...CORNER_3, { point: { row: 1, col: 1 }, player: 'player1' }],
  },
  wideVision: { ...BASE_DEMO, squareSizes: { min: 2 }, preList: BIG_CORNERS },
  maze: {
    ...BASE_DEMO,
    inactiveDots: [
      { row: 1, col: 1 },
      { row: 0, col: 2 },
    ],
    preList: CORNER_3,
  },
  anchor: { ...BASE_DEMO, pointToHit: { row: 1, col: 1 }, preList: CORNER_3 },
  doubleStrike: {
    ...BASE_DEMO,
    objective: { type: 'doubleSquare', count: 1 },
    preList: [
      { point: { row: 0, col: 0 }, player: 'player1' },
      { point: { row: 0, col: 1 }, player: 'player1' },
      { point: { row: 0, col: 2 }, player: 'player1' },
      { point: { row: 1, col: 0 }, player: 'player1' },
      { point: { row: 1, col: 2 }, player: 'player1' },
    ],
  },
  goldRush: {
    ...BASE_DEMO,
    modifiers: [{ type: 'gold', startsAtTurn: 1, dots: [{ row: 1, col: 1 }] }],
    preList: [...CORNER_3, { point: { row: 1, col: 1 }, player: 'player1' }],
  },
  aimBig: {
    ...BASE_DEMO,
    squareSizes: { points: { '1': 1, '2': 3, '3': 6 } },
    preList: BIG_CORNERS,
  },
  thaw: {
    ...BASE_DEMO,
    modifiers: [{ type: 'ice', startsAtTurn: 1, dots: [{ row: 2, col: 2 }] }],
    preList: [...CORNER_3, { point: { row: 1, col: 1 }, player: 'player1' }],
  },
  sharedStones: {
    ...BASE_DEMO,
    modifiers: [{ type: 'neutral', startsAtTurn: 1, dots: [{ row: 1, col: 1 }] }],
    preList: CORNER_3,
  },
  diagonal: {
    ...BASE_DEMO,
    allowTilted: true,
    objective: { type: 'shape', shape: 'tilted', count: 1 },
    preList: [
      { point: { row: 0, col: 1 }, player: 'player1' },
      { point: { row: 1, col: 2 }, player: 'player1' },
      { point: { row: 2, col: 1 }, player: 'player1' },
      { point: { row: 1, col: 0 }, player: 'player1' },
    ],
  },
};

const BOX_SX = {
  width: CANVAS_SIZE,
  height: CANVAS_SIZE,
  borderRadius: '14px',
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'background.default',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
} as const;

export function DailyFamilyMiniCanvas({ family }: { readonly family: DailyFamilyId }): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const palette = useBoardPalette();
  const state: GameState = useMemo(
    () => createGame(parseLevelConfig(DEMO_CONFIGS[family])),
    [family],
  );
  const hintPoint =
    family === 'doubleStrike' || family === 'anchor' || family === 'maze'
      ? { row: 1, col: 1 }
      : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderBoard({
      canvas,
      state,
      layout: calculateLayout(CANVAS_SIZE, CANVAS_SIZE, 3, 3),
      palette,
      hintPoint,
      suppressCanvasTacticalLabel: true,
    });
  }, [state, palette, hintPoint]);

  return (
    <Box data-testid="daily-family-mini-canvas" data-family={family} sx={BOX_SX}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        style={{ width: CANVAS_SIZE, height: CANVAS_SIZE, display: 'block' }}
      />
    </Box>
  );
}
