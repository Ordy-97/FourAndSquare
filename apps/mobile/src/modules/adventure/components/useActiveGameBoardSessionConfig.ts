import type { BonusId } from '@fourandsquare/game-core';
import type { usePreSessionOnboarding } from './useActiveBoardOnboarding.js';
import type { useBoardEffects } from './useActiveGameBoardHelpers.js';
import type { UseActiveGameBoardProps } from './useActiveGameBoardTypes.js';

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
