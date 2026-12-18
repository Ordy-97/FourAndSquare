import type { OnlineTerrainId, SquareSizesConfig } from '@fourandsquare/game-core';

export type SalonMatchType = 'local' | 'ai';

export type SalonLocalMode = 'normal' | 'chronoTurn' | 'fat';

export type SalonAiLevel = 'beginner' | 'easy' | 'moyen' | 'hard';

export interface SalonConfig {
  readonly matchType: SalonMatchType;
  readonly localMode: SalonLocalMode;
  readonly chronoSeconds: number;
  readonly targetScore: number | null;
  readonly aiLevel: SalonAiLevel;
  readonly aiChronoSeconds: number | null;
  readonly gridSize: number;
  readonly terrainId?: OnlineTerrainId;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly player1Name?: string;
  readonly player2Name?: string;
}
