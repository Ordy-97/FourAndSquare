import type { MotifId } from '@fourandsquare/game-core';

export interface MiniSquareShape {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

export interface MiniDot {
  readonly x: number;
  readonly y: number;
  readonly tone: 'player' | 'opponent' | 'gold' | 'finish';
}

export interface MotifMiniGridScene {
  readonly squares: readonly MiniSquareShape[];
  readonly threats?: readonly MiniSquareShape[];
  readonly dots: readonly MiniDot[];
  readonly path?: string;
}

const P = [24, 60, 96] as const;

export const MOTIF_SCENES: Readonly<Record<MotifId, MotifMiniGridScene>> = {
  nested: {
    squares: [
      { x: 24, y: 24, size: 72 },
      { x: 44, y: 44, size: 32 },
    ],
    dots: [
      { x: 44, y: 44, tone: 'player' },
      { x: 76, y: 44, tone: 'player' },
      { x: 44, y: 76, tone: 'player' },
      { x: 76, y: 76, tone: 'player' },
      { x: 24, y: 24, tone: 'player' },
      { x: 96, y: 24, tone: 'player' },
      { x: 24, y: 96, tone: 'player' },
      { x: 96, y: 96, tone: 'finish' },
    ],
  },
  fork: {
    squares: [],
    threats: [
      { x: P[0], y: P[0], size: 36 },
      { x: P[1], y: P[0], size: 36 },
    ],
    dots: [
      { x: P[0], y: P[0], tone: 'player' },
      { x: P[0], y: P[1], tone: 'player' },
      { x: P[2], y: P[0], tone: 'player' },
      { x: P[2], y: P[1], tone: 'player' },
      { x: P[1], y: P[1], tone: 'finish' },
    ],
  },
  chain: {
    squares: [
      { x: P[0], y: P[0], size: 36 },
      { x: P[1], y: P[0], size: 36 },
      { x: P[0], y: P[1], size: 36 },
    ],
    dots: [
      { x: P[0], y: P[0], tone: 'player' },
      { x: P[1], y: P[0], tone: 'player' },
      { x: P[2], y: P[0], tone: 'player' },
      { x: P[0], y: P[1], tone: 'player' },
      { x: P[2], y: P[1], tone: 'player' },
      { x: P[0], y: P[2], tone: 'player' },
      { x: P[1], y: P[2], tone: 'player' },
      { x: P[1], y: P[1], tone: 'finish' },
    ],
  },
  giant: {
    squares: [{ x: 22, y: 22, size: 76 }],
    dots: [
      { x: 22, y: 22, tone: 'player' },
      { x: 98, y: 22, tone: 'player' },
      { x: 22, y: 98, tone: 'player' },
      { x: 98, y: 98, tone: 'finish' },
    ],
  },
  wall: {
    squares: [],
    threats: [{ x: P[0], y: P[0], size: 36 }],
    dots: [
      { x: P[0], y: P[0], tone: 'opponent' },
      { x: P[1], y: P[0], tone: 'opponent' },
      { x: P[0], y: P[1], tone: 'opponent' },
      { x: P[1], y: P[1], tone: 'finish' },
    ],
  },
  cool: {
    squares: [{ x: P[0], y: P[0], size: 36 }],
    dots: [
      { x: P[0], y: P[0], tone: 'player' },
      { x: P[1], y: P[0], tone: 'player' },
      { x: P[0], y: P[1], tone: 'player' },
      { x: P[1], y: P[1], tone: 'finish' },
    ],
    path: 'M72 78 L80 86 L96 68',
  },
  gold: {
    squares: [{ x: P[0], y: P[0], size: 36 }],
    dots: [
      { x: P[0], y: P[0], tone: 'gold' },
      { x: P[1], y: P[0], tone: 'player' },
      { x: P[0], y: P[1], tone: 'player' },
      { x: P[1], y: P[1], tone: 'finish' },
      { x: P[2], y: P[1], tone: 'gold' },
      { x: P[2], y: P[2], tone: 'gold' },
    ],
  },
  comeback: {
    squares: [
      { x: P[1], y: P[0], size: 36 },
      { x: P[1], y: P[1], size: 36 },
    ],
    threats: [{ x: P[0], y: P[0], size: 36 }],
    dots: [
      { x: P[1], y: P[0], tone: 'player' },
      { x: P[2], y: P[0], tone: 'player' },
      { x: P[2], y: P[1], tone: 'player' },
      { x: P[1], y: P[2], tone: 'player' },
      { x: P[2], y: P[2], tone: 'player' },
      { x: P[1], y: P[1], tone: 'finish' },
    ],
    path: 'M24 88 L48 68 L66 74 L94 34',
  },
};
