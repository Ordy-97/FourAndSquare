import type { TimedChestKind } from '../config/index.js';
import type { ChestDropReason } from '../model/index.js';

export interface AdventureChestDropInput {
  readonly pacing?: string;
  readonly starsEarned: number;
  readonly isFirstWin: boolean;
}

export interface AdventureChestDrop {
  readonly kind: TimedChestKind;
  readonly reason: ChestDropReason;
}

export function resolveAdventureChestDrop(input: AdventureChestDropInput): AdventureChestDrop {
  if (input.pacing === 'boss') {
    return { kind: 'or', reason: 'boss' };
  }
  if (input.isFirstWin && input.starsEarned >= 3) {
    return { kind: 'argent', reason: 'threeStarsFirstTry' };
  }
  return { kind: 'bois', reason: 'victory' };
}
