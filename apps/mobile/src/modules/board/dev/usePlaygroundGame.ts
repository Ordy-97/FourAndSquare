import { useCallback, useState } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { applyMove, createGame } from '@fourandsquare/game-core';

export function usePlaygroundGame() {
  const [size, setSize] = useState<number>(4);
  const [showAids, setShowAids] = useState<boolean>(false);
  const [gameState, setGameState] = useState<GameState>(() => createGame({ nbRow: 4, nbCol: 4 }));

  const handleSizeChange = useCallback((newSize: number) => {
    setSize(newSize);
    setGameState(createGame({ nbRow: newSize, nbCol: newSize }));
  }, []);

  const handleReset = useCallback(() => {
    setGameState(createGame({ nbRow: size, nbCol: size }));
  }, [size]);

  const handlePlay = useCallback((point: Point) => {
    setGameState((current) => {
      if (current.endResult.isGameOver) return current;
      try {
        const { state } = applyMove(current, point);
        return state;
      } catch {
        return current;
      }
    });
  }, []);

  return {
    size,
    showAids,
    gameState,
    setShowAids,
    handleSizeChange,
    handleReset,
    handlePlay,
  };
}
