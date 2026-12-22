import type { BonusId } from '@fourandsquare/game-core';

export type BonusConsumedListener = (bonusId: BonusId, count: number) => void;

const listeners = new Set<BonusConsumedListener>();

export function registerBonusConsumedListener(listener: BonusConsumedListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyBonusConsumed(bonusId: BonusId, count: number): void {
  for (const listener of listeners) {
    listener(bonusId, count);
  }
}
