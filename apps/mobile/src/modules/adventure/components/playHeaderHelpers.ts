import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import type { useActiveGameBoard } from './useActiveGameBoard.js';

export interface PlayHeaderAreaProps {
  readonly props: ActiveGameBoardProps;
  readonly session: ReturnType<typeof useActiveGameBoard>['session'];
  readonly coach: ReturnType<typeof useActiveGameBoard>['coach'];
  readonly guides?: ReturnType<typeof useActiveGameBoard>['guides'];
  readonly guidedProgress?: ReturnType<typeof useActiveGameBoard>['guidedProgress'];
  readonly isEntranceAnimating: boolean;
  readonly isOpponentIntroPending?: boolean;
  readonly showHourglassBonus?: boolean;
}

export function triggerTimeExhausted(
  session: PlayHeaderAreaProps['session'],
  onGameOver: ActiveGameBoardProps['onGameOver'],
): void {
  onGameOver({
    ...session.state,
    endResult: { isGameOver: true, isVictory: false, reason: 'timeExhausted' },
  });
}

export function resolveClockPaused(areaProps: PlayHeaderAreaProps): {
  readonly isOver: boolean;
  readonly isPausedBase: boolean;
  readonly isClockPaused: boolean;
} {
  const { session, isEntranceAnimating, isOpponentIntroPending, guides } = areaProps;
  const isOver = session.state.endResult.isGameOver;
  const isBlocked =
    isEntranceAnimating ||
    Boolean(isOpponentIntroPending) ||
    Boolean(guides?.newRule.isPending) ||
    Boolean(guides?.nestedDemo.isActive);
  const isClockPaused = isBlocked || session.state.activePlayer !== 'player1' || session.aiThinking;
  return { isOver, isPausedBase: isBlocked, isClockPaused };
}

function resolveDemoStripProps(demo: NonNullable<PlayHeaderAreaProps['guides']>['nestedDemo']) {
  return {
    messageKey: demo.bubbleKey,
    completedRecently: demo.completedRecently,
    completedMessageKey: demo.completedMessageKey,
    expression: demo.phase === 'celebrating' ? ('happy' as const) : ('encouraging' as const),
    showMascot: true,
  };
}

function resolveStandardStripProps(
  coach: PlayHeaderAreaProps['coach'],
  guides?: PlayHeaderAreaProps['guides'],
) {
  const mascot = guides?.mascot.active;
  const fallbackExpr = coach.completedRecently ? ('happy' as const) : ('neutral' as const);
  return {
    messageKey: coach.bubbleKey ?? mascot?.bubbleKey ?? null,
    completedRecently: coach.completedRecently,
    completedMessageKey: coach.completedMessageKey,
    expression: mascot?.expression ?? fallbackExpr,
    showMascot: guides?.coachEnabled ?? true,
  };
}

export function resolveCoachStripProps(
  coach: PlayHeaderAreaProps['coach'],
  guides?: PlayHeaderAreaProps['guides'],
) {
  if (guides?.nestedDemo.isActive) return resolveDemoStripProps(guides.nestedDemo);
  return resolveStandardStripProps(coach, guides);
}
