import { createPoint } from '@fourandsquare/game-core';
import type { GameSessionState } from '../model/gameTypes.js';

export function createInitialSession(): GameSessionState {
  return Object.freeze({
    activePlayer: 'player1',
    selectedPoints: Object.freeze([createPoint(0, 0)]),
    scorePlayer1: 0,
    scorePlayer2: 0,
  });
}
