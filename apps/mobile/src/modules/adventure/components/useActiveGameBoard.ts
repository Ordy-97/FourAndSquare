import { useCallback, useMemo, useState } from 'react';
import type { AdaptiveTuning, Point } from '@fourandsquare/game-core';
import { applyMove } from '@fourandsquare/game-core';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import {
  createEffectsHandler,
  getBoardAudio,
  useAnimationEngine,
  useGameSession,
  type BoardAnimation,
} from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useAdaptiveSilentHint } from '../hooks/useAdaptiveSilentHint.js';
import { useCoach } from '../hooks/useCoach.js';
import type { AdventureLevel } from '../model/types.js';
import { useDebugGameOver, useGameOverEffect } from './useActiveGameBoardGameOver.js';

interface UseActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly onGameOver: (state: ReturnType<typeof useGameSession>['state']) => void;
  readonly isEntranceAnimating?: boolean;
}

function useBoardEffects(addAnimation: (anim: BoardAnimation) => void) {
  const audio = useMemo(() => getBoardAudio(), []);
  return useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics: capacitorHapticsPort,
        triggerAnimation: addAnimation,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, addAnimation],
  );
}

function useBoardPlayHandler(
  session: ReturnType<typeof useGameSession>,
  coach: ReturnType<typeof useCoach>,
  silentHint: ReturnType<typeof useAdaptiveSilentHint>,
) {
  return useCallback(
    (point: Point) => {
      coach.onUserInteraction();
      silentHint.onUserInteraction();
      const stateBefore = session.state;
      const res = applyMove(stateBefore, point);
      coach.handleMovePlayed({
        move: point,
        stateBefore,
        newSquares: res.newSquares,
        isHuman: true,
      });
      session.play(point);
    },
    [coach, silentHint, session],
  );
}

export function useActiveGameBoard(props: UseActiveGameBoardProps) {
  const { level, attemptCount, defenseMalus, adaptiveTuning, onGameOver } = props;
  const [, setFrameTick] = useState(0);
  const triggerRender = useCallback(() => setFrameTick((t) => t + 1), []);
  const { animations, addAnimation } = useAnimationEngine(triggerRender);
  const effectsHandler = useBoardEffects(addAnimation);

  const session = useGameSession(level.config, {
    vsAi: !level.config.only,
    aiLevel: level.config.iaLevel,
    aiStyle: level.config.aiStyle,
    controllers: { player1: 'human', player2: level.config.only ? 'human' : 'ai' },
    defenseMalus,
    attackDelta: adaptiveTuning?.attackDelta,
    defenseDelta: adaptiveTuning?.defenseDelta,
    onEvent: effectsHandler,
  });

  const coach = useCoach({
    level,
    gameState: session.state,
    onTriggerAnimation: addAnimation,
    isGameOver: session.state.endResult.isGameOver,
    initialShowRing: attemptCount > 1 && level.number === 4,
    enabled: !props.isEntranceAnimating,
  });

  const silentHint = useAdaptiveSilentHint({
    gameState: session.state,
    hintAfterMs: adaptiveTuning?.hintAfterMs ?? null,
    isEntranceAnimating: props.isEntranceAnimating,
  });

  useGameOverEffect(session.state, onGameOver);
  useDebugGameOver(session.state, onGameOver);
  const handlePlay = useBoardPlayHandler(session, coach, silentHint);

  const effectiveCoach = useMemo(
    () => ({ ...coach, hintPoint: coach.hintPoint ?? silentHint.silentHintPoint }),
    [coach, silentHint.silentHintPoint],
  );

  return { session, coach: effectiveCoach, animations, handlePlay };
}
