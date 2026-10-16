import { create } from 'zustand';
import { ONLINE_UNLOCK_XP } from '@fourandsquare/game-core';

interface PlayerXpState {
  readonly xp: number;
  readonly requiredArenaXp: number;
  readonly isArenaUnlocked: boolean;
  readonly setXp: (xp: number) => void;
  readonly toggleDevXp: () => void;
}

export const usePlayerXp = create<PlayerXpState>((set) => ({
  xp: 0,
  requiredArenaXp: ONLINE_UNLOCK_XP,
  isArenaUnlocked: false,
  setXp: (xp: number) => {
    set({
      xp,
      isArenaUnlocked: xp >= ONLINE_UNLOCK_XP,
    });
  },
  toggleDevXp: () => {
    set((state) => {
      const nextXp = state.xp >= ONLINE_UNLOCK_XP ? 0 : ONLINE_UNLOCK_XP;
      return {
        xp: nextXp,
        isArenaUnlocked: nextXp >= ONLINE_UNLOCK_XP,
      };
    });
  },
}));
