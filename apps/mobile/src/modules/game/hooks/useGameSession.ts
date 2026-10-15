import { create } from 'zustand';
import type { GameSessionState } from '../model/gameTypes.js';
import { createInitialSession } from '../services/gameService.js';

interface GameSessionStore extends GameSessionState {
  readonly resetGame: () => void;
}

export const useGameSession = create<GameSessionStore>((set) => ({
  ...createInitialSession(),
  resetGame: () => {
    set(createInitialSession());
  },
}));
