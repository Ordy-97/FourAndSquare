import { useCallback, useMemo } from 'react';
import {
  applyMove,
  type BonusId,
  type Point,
  type TacticalMoveType,
} from '@fourandsquare/game-core';
import { i18n } from '../../../shared/i18n/index.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import {
  createEffectsHandler,
  getBoardAudio,
  useGameSession,
  type BoardAnimation,
} from '../../board/index.js';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { REACTION_DISPLAY_MS } from '../config/reactionConfig.js';
import { useInGameReactions } from '../hooks/useInGameReactions.js';
import type { AdventureLevel } from '../model/types.js';
import { useBonusEquipmentStore } from '../services/bonusEquipmentStore.js';
import type { ActiveReaction } from '../services/reactionQueue.js';
import {
  evaluateAndTrackMove,
  type usePostSessionOnboarding,
  type usePreSessionOnboarding,
} from './useActiveBoardOnboarding.js';
import type { useActiveGameBoardBonuses } from './useActiveGameBoardBonuses.js';
import type { UseActiveGameBoardProps } from './useActiveGameBoardTypes.js';
import type { useBoardInteractiveGuides } from './useBoardInteractiveGuides.js';

export type { UseActiveGameBoardProps };

export interface BoardPlayDeps {
  readonly session: ReturnType<typeof useGameSession>;
  readonly bonuses: ReturnType<typeof useActiveGameBoardBonuses>;
  readonly pre: ReturnType<typeof usePreSessionOnboarding>;
  readonly post: ReturnType<typeof usePostSessionOnboarding>;
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
  readonly onMoveReaction: ReturnType<typeof useInGameReactions>['onHumanMoveReaction'];
}

export function executeValidatedPlay(point: Point, deps: BoardPlayDeps): void {
  const { session, pre, post, guides, onMoveReaction } = deps;
  const stateBefore = session.state;
  const res = applyMove(stateBefore, point);
  post.coach.handleMovePlayed({
    move: point,
    stateBefore,
    newSquares: res.newSquares,
    isHuman: true,
  });
  evaluateAndTrackMove({ pre, post, stateBefore, newSquaresCount: res.newSquares.length, point });
  if (!(res.state.endResult.isGameOver && res.state.endResult.isVictory)) {
    onMoveReaction(stateBefore, res.state, point, res.newSquares);
  }
  guides.mascot.evaluateHumanMove(stateBefore, point, res.newSquares);
  session.play(point);
}

export function useAdventureBoardReactions(
  level: AdventureLevel,
  addAnimation: (anim: BoardAnimation) => void,
  onTacticalMove: (type: TacticalMoveType) => void,
) {
  const triggerCanvas = useCallback(
    (reaction: ActiveReaction) => {
      const text = reaction.params ? i18n.t(reaction.key, reaction.params) : i18n.t(reaction.key);
      const point = reaction.point ?? {
        row: Math.floor(level.config.nbRow / 2),
        col: Math.floor(level.config.nbCol / 2),
      };
      addAnimation({
        type: 'reaction_label',
        point,
        text,
        kind: reaction.kind,
        tone: reaction.tone,
        startMs: Date.now(),
        durationMs: REACTION_DISPLAY_MS,
      });
    },
    [addAnimation, level.config.nbRow, level.config.nbCol],
  );
  const reactions = useInGameReactions(level.id, triggerCanvas);
  const handleTactical = useCallback(
    (type: TacticalMoveType, point: Point) => {
      onTacticalMove(type);
      reactions.onTacticalReaction(type, point);
    },
    [onTacticalMove, reactions],
  );
  return { handleTactical, onHumanMoveReaction: reactions.onHumanMoveReaction };
}

export function useBoardEffects(
  addAnimation: (anim: BoardAnimation) => void,
  onTacticalMove: (type: TacticalMoveType, point: Point) => void,
) {
  const audio = useMemo(() => getBoardAudio(), []);
  return useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics: capacitorHapticsPort,
        triggerAnimation: addAnimation,
        onTacticalMove,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, addAnimation, onTacticalMove],
  );
}

export function useEquippedBonuses(levelNumber: number) {
  const isShopUnlocked = useEconomyStore((s) => s.isShopUnlocked);
  const areBonusesEnabled = isShopUnlocked || levelNumber >= SHOP_UNLOCK_LEVEL;
  const storedBonuses = useBonusEquipmentStore((s) => s.equippedSlots);
  const equippedBonuses = useMemo(
    () => (areBonusesEnabled ? storedBonuses : ([null, null] as const)),
    [areBonusesEnabled, storedBonuses],
  );
  return { areBonusesEnabled, equippedBonuses };
}

export function buildSessionOpts(
  props: UseActiveGameBoardProps,
  deps: {
    readonly equippedBonuses: readonly (BonusId | null)[];
    readonly effectsHandler: ReturnType<typeof useBoardEffects>;
    readonly pre: ReturnType<typeof usePreSessionOnboarding>;
    readonly isPaused: boolean;
  },
) {
  const { config } = props.level;
  return {
    vsAi: !config.only,
    aiLevel: config.iaLevel,
    aiStyle: config.aiStyle,
    controllers: {
      player1: 'human' as const,
      player2: config.only ? ('human' as const) : ('ai' as const),
    },
    equippedBonuses: deps.equippedBonuses,
    defenseMalus: props.defenseMalus,
    attackDelta: props.adaptiveTuning?.attackDelta,
    defenseDelta: props.adaptiveTuning?.defenseDelta,
    tacticalFeedback: deps.pre.tactical.tacticalFeedback,
    stageKey: deps.pre.guided.stageKey,
    onEvent: deps.effectsHandler,
    isPaused: deps.isPaused,
    chronoSeconds: config.turnTimer,
  };
}

export function isSessionGameplayPaused(
  props: UseActiveGameBoardProps,
  pre: ReturnType<typeof usePreSessionOnboarding>,
  newRule: { readonly isPending: boolean; readonly isOpen: boolean },
): boolean {
  return [
    props.isEntranceAnimating,
    pre.opponentIntro.isPending,
    pre.coachWelcome.isPending,
    pre.guided.isTransitioning,
    newRule.isPending,
    newRule.isOpen,
    props.showAbandonDialog,
    props.isObjectiveModalOpen,
  ].some(Boolean);
}
