import type { MotifId } from '@fourandsquare/game-core';

export interface MiniSquareShape {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly phase: 'pre' | 'win' | 'opponent';
  readonly delayStep?: number;
}

export interface MiniThreatShape {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly owner: 'player' | 'opponent';
}

export interface MiniDot {
  readonly x: number;
  readonly y: number;
  readonly tone: 'player' | 'opponent' | 'gold' | 'key' | 'target';
}

export interface MiniBadge {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly tone: 'primary' | 'gold' | 'success';
  readonly width?: number;
}

export interface MotifMiniGridScene {
  readonly gridX: readonly number[];
  readonly gridY: readonly number[];
  readonly squares: readonly MiniSquareShape[];
  readonly threats?: readonly MiniThreatShape[];
  readonly dots: readonly MiniDot[];
  readonly arrowPath?: string;
  readonly badge?: MiniBadge;
  readonly showNoBonus?: { readonly x: number; readonly y: number };
  readonly blockAt?: { readonly x: number; readonly y: number };
}

const G3 = [30, 70, 110] as const;
const G4 = [22, 54, 86, 118] as const;
const G4Y = [38, 70, 102] as const;
const G5 = [18, 44, 70, 96, 122] as const;

const dots = (tone: MiniDot['tone'], pts: readonly (readonly [number, number])[]): MiniDot[] =>
  pts.map(([x, y]) => ({ x, y, tone }));

export const MOTIF_SCENES: Readonly<Record<MotifId, MotifMiniGridScene>> = {
  nested: {
    gridX: G4,
    gridY: G4,
    squares: [
      { x: 22, y: 22, size: 96, phase: 'win' },
      { x: 54, y: 54, size: 32, phase: 'pre' },
    ],
    dots: [
      ...dots('player', [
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
    gridX: G3,
    gridY: G3,
    squares: [],
    threats: [
      { x: 30, y: 30, size: 40, owner: 'player' },
      { x: 70, y: 70, size: 40, owner: 'player' },
    ],
    dots: [
      ...dots('player', [
        [30, 30],
        [30, 70],
        [110, 70],
        [110, 110],
      ]),
      { x: 70, y: 70, tone: 'key' },
      ...dots('target', [
        [70, 30],
        [70, 110],
      ]),
    ],
    badge: { x: 110, y: 28, label: '×2', tone: 'primary' },
  },
  chain: {
    gridX: G3,
    gridY: G3,
    squares: [
      { x: 30, y: 30, size: 40, phase: 'win', delayStep: 0 },
      { x: 70, y: 30, size: 40, phase: 'win', delayStep: 1 },
      { x: 30, y: 70, size: 40, phase: 'win', delayStep: 2 },
    ],
    dots: [
      ...dots('player', [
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
    gridX: G5,
    gridY: G5,
    squares: [{ x: 18, y: 18, size: 104, phase: 'win' }],
    dots: [
      ...dots('player', [
        [18, 18],
        [122, 18],
        [18, 122],
      ]),
      { x: 122, y: 122, tone: 'key' },
    ],
    badge: { x: 70, y: 70, label: '4×4', tone: 'primary', width: 34 },
  },
  wall: {
    gridX: G3,
    gridY: G3,
    squares: [],
    threats: [{ x: 30, y: 30, size: 40, owner: 'opponent' }],
    dots: [
      ...dots('opponent', [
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
    gridX: G3,
    gridY: G3,
    squares: [{ x: 30, y: 30, size: 40, phase: 'win' }],
    dots: [
      ...dots('player', [
        [30, 30],
        [70, 30],
        [30, 70],
      ]),
      { x: 70, y: 70, tone: 'key' },
    ],
    showNoBonus: { x: 96, y: 98 },
  },
  gold: {
    gridX: G3,
    gridY: G3,
    squares: [{ x: 30, y: 30, size: 40, phase: 'win' }],
    dots: [
      ...dots('gold', [
        [30, 30],
        [70, 30],
        [30, 70],
      ]),
      { x: 70, y: 70, tone: 'key' },
    ],
    badge: { x: 96, y: 98, label: '×3', tone: 'gold' },
  },
  comeback: {
    gridX: G4,
    gridY: G4Y,
    squares: [
      { x: 22, y: 38, size: 32, phase: 'opponent' },
      { x: 22, y: 70, size: 32, phase: 'opponent' },
      { x: 86, y: 38, size: 32, phase: 'win', delayStep: 0 },
      { x: 86, y: 70, size: 32, phase: 'win', delayStep: 1 },
    ],
    dots: [
      ...dots('opponent', [
        [22, 38],
        [54, 38],
        [22, 70],
        [54, 70],
        [22, 102],
        [54, 102],
      ]),
      ...dots('player', [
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
};
