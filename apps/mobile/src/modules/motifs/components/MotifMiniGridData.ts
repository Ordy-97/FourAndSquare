import type { MotifId } from '@fourandsquare/game-core';
import { MOTIF_SCENES_EXTRA } from './MotifMiniGridExtraScenes.js';
import {
  MOTIF_G3,
  MOTIF_G4,
  MOTIF_G5,
  motifDots,
  type MotifMiniGridScene,
} from './MotifMiniGridTypes.js';

export type {
  MiniSquareShape,
  MiniThreatShape,
  MiniDot,
  MiniBadge,
  MotifMiniGridScene,
} from './MotifMiniGridTypes.js';

const FIRST_FOUR = {
  nested: {
    gridX: MOTIF_G4,
    gridY: MOTIF_G4,
    squares: [
      { x: 22, y: 22, size: 96, phase: 'win' },
      { x: 54, y: 54, size: 32, phase: 'pre' },
    ],
    dots: [
      ...motifDots('player', [
        [54, 54],
        [86, 54],
        [54, 86],
        [86, 86],
        [22, 22],
        [118, 22],
        [22, 118],
      ]),
      { x: 118, y: 118, tone: 'key' },
    ],
  },
  fork: {
    gridX: MOTIF_G3,
    gridY: MOTIF_G3,
    squares: [],
    threats: [
      { x: 30, y: 30, size: 40, owner: 'player' },
      { x: 70, y: 70, size: 40, owner: 'player' },
    ],
    dots: [
      ...motifDots('player', [
        [30, 30],
        [30, 70],
        [110, 70],
        [110, 110],
      ]),
      { x: 70, y: 70, tone: 'key' },
      ...motifDots('target', [
        [70, 30],
        [70, 110],
      ]),
    ],
    badge: { x: 110, y: 28, label: '×2', tone: 'primary' },
  },
  chain: {
    gridX: MOTIF_G3,
    gridY: MOTIF_G3,
    squares: [
      { x: 30, y: 30, size: 40, phase: 'win', delayStep: 0 },
      { x: 70, y: 30, size: 40, phase: 'win', delayStep: 1 },
      { x: 30, y: 70, size: 40, phase: 'win', delayStep: 2 },
    ],
    dots: [
      ...motifDots('player', [
        [30, 30],
        [70, 30],
        [110, 30],
        [30, 70],
        [110, 70],
        [30, 110],
        [70, 110],
      ]),
      { x: 70, y: 70, tone: 'key' },
    ],
    badge: { x: 96, y: 96, label: '×3', tone: 'primary' },
  },
  giant: {
    gridX: MOTIF_G5,
    gridY: MOTIF_G5,
    squares: [{ x: 18, y: 18, size: 104, phase: 'win' }],
    dots: [
      ...motifDots('player', [
        [18, 18],
        [122, 18],
        [18, 122],
      ]),
      { x: 122, y: 122, tone: 'key' },
    ],
    badge: { x: 70, y: 70, label: '4×4', tone: 'primary', width: 34 },
  },
} satisfies Partial<Record<MotifId, MotifMiniGridScene>>;

export const MOTIF_SCENES: Readonly<Record<MotifId, MotifMiniGridScene>> = {
  ...FIRST_FOUR,
  ...MOTIF_SCENES_EXTRA,
};
