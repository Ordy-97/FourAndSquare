import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerId } from '@fourandsquare/game-core';
import { YOUR_TURN_BUBBLE_DURATION_MS } from '../config/index.js';
import type { AdventureLevel } from '../model/types.js';

export function useLevel2TurnCoach(
  level: AdventureLevel,
  activePlayer: PlayerId,
  isGameOver: boolean,
) {
  const isLevel2 = level.number === 2 && !level.config.only;
  const [turnBubbleKey, setTurnBubbleKey] = useState<string | null>(null);
  const stageRef = useRef<'idle' | 'aiShown' | 'done'>('idle');
  const prevPlayerRef = useRef<PlayerId>(activePlayer);

  const clearTurnBubble = useCallback(() => {
    setTurnBubbleKey(null);
  }, []);

  useEffect(() => {
    if (!isLevel2 || isGameOver) {
      prevPlayerRef.current = activePlayer;
      return undefined;
    }
    const prev = prevPlayerRef.current;
    prevPlayerRef.current = activePlayer;
    if (prev === activePlayer) return undefined;

    if (stageRef.current === 'idle' && activePlayer === 'player2') {
      stageRef.current = 'aiShown';
      setTurnBubbleKey('adventure.tutorial.aiTurn');
      return undefined;
    }
    if (stageRef.current === 'aiShown' && activePlayer === 'player1') {
      stageRef.current = 'done';
      setTurnBubbleKey('adventure.tutorial.yourTurn');
      const timer = setTimeout(() => setTurnBubbleKey(null), YOUR_TURN_BUBBLE_DURATION_MS);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isLevel2, activePlayer, isGameOver]);

  return { turnBubbleKey, clearTurnBubble };
}
