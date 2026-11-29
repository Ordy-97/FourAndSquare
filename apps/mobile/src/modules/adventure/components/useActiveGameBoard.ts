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
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useAdaptiveSilentHint } from '../hooks/useAdaptiveSilentHint.js';
import { useCoach } from '../hooks/useCoach.js';
import type { AdventureLevel } from '../model/types.js';
import { useBonusEquipmentStore } from '../services/bonusEquipmentStore.js';
import { useActiveGameBoardBonuses } from './useActiveGameBoardBonuses.js';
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
  bonuses: ReturnType<typeof useActiveGameBoardBonuses>,
) {
  return useCallback(
    (point: Point) => {
      if (bonuses.isLockSelecting) {
        bonuses.setPendingLockPoint(point);
        return;
      }
      bonuses.clearHint();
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
    [coach, silentHint, session, bonuses],
  );
}

function buildSessionOptions(
  props: UseActiveGameBoardProps,
  equippedBonuses: readonly (import('@fourandsquare/game-core').BonusId | null)[],
  onEvent: ReturnType<typeof useBoardEffects>,
) {
  const { level, defenseMalus, adaptiveTuning } = props;
  const player2 = level.config.only ? ('human' as const) : ('ai' as const);
  return {
    vsAi: !level.config.only,
    aiLevel: level.config.iaLevel,
    aiStyle: level.config.aiStyle,
    controllers: { player1: 'human' as const, player2 },
    equippedBonuses,
    defenseMalus,
    attackDelta: adaptiveTuning?.attackDelta,
    defenseDelta: adaptiveTuning?.defenseDelta,
    onEvent,
  };
}

function useEffectiveCoach(
  props: UseActiveGameBoardProps,
  session: ReturnType<typeof useGameSession>,
  addAnimation: ReturnType<typeof useAnimationEngine>['addAnimation'],
  bonuses: ReturnType<typeof useActiveGameBoardBonuses>,
) {
  const coach = useCoach({
    level: props.level,
    gameState: session.state,
    onTriggerAnimation: addAnimation,
    isGameOver: session.state.endResult.isGameOver,
    initialShowRing: props.attemptCount > 1 && props.level.number === 4,
    enabled: !props.isEntranceAnimating,
  });
  const silentHint = useAdaptiveSilentHint({
    gameState: session.state,
    hintAfterMs: props.adaptiveTuning?.hintAfterMs ?? null,
    isEntranceAnimating: props.isEntranceAnimating,
  });
  const effectiveCoach = useMemo(
    () => ({
      ...coach,
      hintPoint: coach.hintPoint ?? silentHint.silentHintPoint ?? bonuses.bonusHintPoint,
    }),
    [coach, silentHint.silentHintPoint, bonuses.bonusHintPoint],
  );
  return { coach, silentHint, effectiveCoach };
}

export function useActiveGameBoard(props: UseActiveGameBoardProps) {
  const isShopUnlocked = useEconomyStore((s) => s.isShopUnlocked);
  const areBonusesEnabled = isShopUnlocked || props.level.number >= SHOP_UNLOCK_LEVEL;
  const storedBonuses = useBonusEquipmentStore((s) => s.equippedSlots);
  const equippedBonuses = useMemo(
    () => (areBonusesEnabled ? storedBonuses : ([null, null] as const)),
    [areBonusesEnabled, storedBonuses],
  );
  const [, setFrameTick] = useState(0);
  const triggerRender = useCallback(() => setFrameTick((t) => t + 1), []);
  const { animations, addAnimation } = useAnimationEngine(triggerRender);
  const effectsHandler = useBoardEffects(addAnimation);

  const session = useGameSession(
    props.level.config,
    buildSessionOptions(props, equippedBonuses, effectsHandler),
  );
  const bonuses = useActiveGameBoardBonuses(session);
  const { coach, silentHint, effectiveCoach } = useEffectiveCoach(
    props,
    session,
    addAnimation,
    bonuses,
  );

  useGameOverEffect(session.state, props.onGameOver);
  useDebugGameOver(session.state, props.onGameOver);
  const handlePlay = useBoardPlayHandler(session, coach, silentHint, bonuses);

  return { session, coach: effectiveCoach, animations, handlePlay, bonuses, areBonusesEnabled };
}
