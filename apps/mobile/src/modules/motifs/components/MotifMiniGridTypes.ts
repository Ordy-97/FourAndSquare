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

export const MOTIF_G3 = [30, 70, 110] as const;
export const MOTIF_G4 = [22, 54, 86, 118] as const;
export const MOTIF_G4Y = [38, 70, 102] as const;
export const MOTIF_G5 = [18, 44, 70, 96, 122] as const;

export const motifDots = (
  tone: MiniDot['tone'],
  pts: readonly (readonly [number, number])[],
): MiniDot[] => pts.map(([x, y]) => ({ x, y, tone }));

export type MotifSceneSubset = Pick<
  Record<MotifId, MotifMiniGridScene>,
  'nested' | 'fork' | 'chain' | 'giant'
>;
