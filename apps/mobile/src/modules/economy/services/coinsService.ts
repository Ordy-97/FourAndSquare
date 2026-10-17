import { COINS_PER_FIRST_WIN } from '../config/index.js';

export function calculateCoinsGain(isFirstWin: boolean): number {
  if (!isFirstWin) return 0;
  return COINS_PER_FIRST_WIN;
}
