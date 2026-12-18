import type { MotifId } from '@fourandsquare/game-core';
import {
  MOTIF_G3,
  MOTIF_G4,
  MOTIF_G4Y,
  motifDots,
  type MotifMiniGridScene,
} from './MotifMiniGridTypes.js';

export const MOTIF_SCENES_EXTRA = {
  wall: {
    gridX: MOTIF_G3,
    gridY: MOTIF_G3,
    squares: [],
    threats: [{ x: 30, y: 30, size: 40, owner: 'opponent' }],
    dots: [
      ...motifDots('opponent', [
        [30, 30],
        [70, 30],
        [30, 70],
      ]),
      { x: 70, y: 70, tone: 'key' },
    ],
    blockAt: { x: 70, y: 70 },
    badge: { x: 96, y: 100, label: '×3', tone: 'success' },
  },
  cool: {
    gridX: MOTIF_G3,
    gridY: MOTIF_G3,
    squares: [{ x: 30, y: 30, size: 40, phase: 'win' }],
    dots: [
      ...motifDots('player', [
        [30, 30],
        [70, 30],
        [30, 70],
      ]),
      { x: 70, y: 70, tone: 'key' },
    ],
    showNoBonus: { x: 96, y: 98 },
  },
  gold: {
    gridX: MOTIF_G3,
    gridY: MOTIF_G3,
    squares: [{ x: 30, y: 30, size: 40, phase: 'win' }],
    dots: [
      ...motifDots('gold', [
        [30, 30],
        [70, 30],
        [30, 70],
      ]),
      { x: 70, y: 70, tone: 'key' },
    ],
    badge: { x: 96, y: 98, label: '×3', tone: 'gold' },
  },
  comeback: {
    gridX: MOTIF_G4,
    gridY: MOTIF_G4Y,
    squares: [
      { x: 22, y: 38, size: 32, phase: 'opponent' },
      { x: 22, y: 70, size: 32, phase: 'opponent' },
      { x: 86, y: 38, size: 32, phase: 'win', delayStep: 0 },
      { x: 86, y: 70, size: 32, phase: 'win', delayStep: 1 },
    ],
    dots: [
      ...motifDots('opponent', [
        [22, 38],
        [54, 38],
        [22, 70],
        [54, 70],
        [22, 102],
        [54, 102],
      ]),
      ...motifDots('player', [
        [86, 38],
        [118, 38],
        [118, 70],
        [86, 102],
        [118, 102],
      ]),
      { x: 86, y: 70, tone: 'key' },
    ],
    arrowPath: 'M58 92 L70 76 L80 48',
    badge: { x: 70, y: 18, label: '-2 → +1', tone: 'success', width: 58 },
  },
} satisfies Partial<Record<MotifId, MotifMiniGridScene>>;
