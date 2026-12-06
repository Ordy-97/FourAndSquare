import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import type { MascotExpression } from './MascotAvatar.js';
import type { useActiveGameBoard } from './useActiveGameBoard.js';

export interface PlayHeaderAreaProps {
  readonly props: ActiveGameBoardProps;
  readonly session: ReturnType<typeof useActiveGameBoard>['session'];
  readonly coach: ReturnType<typeof useActiveGameBoard>['coach'];
  readonly guides?: ReturnType<typeof useActiveGameBoard>['guides'];
  readonly guidedProgress?: ReturnType<typeof useActiveGameBoard>['guidedProgress'];
  readonly isEntranceAnimating: boolean;
  readonly isOpponentIntroPending?: boolean;
  readonly isCoachWelcomePending?: boolean;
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
  const { session, isEntranceAnimating, isOpponentIntroPending, isCoachWelcomePending, guides } =
    areaProps;
  const isOver = session.state.endResult.isGameOver;
  const isBlocked =
    isEntranceAnimating ||
    Boolean(isOpponentIntroPending) ||
    Boolean(isCoachWelcomePending) ||
    Boolean(guides?.newRule.isPending);
  const isClockPaused = isBlocked || session.state.activePlayer !== 'player1' || session.aiThinking;
  return { isOver, isPausedBase: isBlocked, isClockPaused };
}

function resolveCompletedBanner(
  coach: PlayHeaderAreaProps['coach'],
  happyClosedNested: boolean | null | undefined,
) {
  const happy = happyClosedNested !== null && happyClosedNested !== undefined;
  const nestedKey = happyClosedNested ? 'adventure.tutorial.mascotNestedDone' : null;
  return {
    completedRecently: coach.completedRecently || happy,
    completedMessageKey: coach.completedMessageKey ?? nestedKey,
  };
}

function resolveStripExpression(
  mascotExpr: MascotExpression | undefined,
  completedRecently: boolean,
  coachExpr: MascotExpression | undefined,
): MascotExpression {
  if (mascotExpr) return mascotExpr;
  if (completedRecently) return 'happy';
  return coachExpr ?? 'neutral';
}

export function resolveCoachStripProps(
  coach: PlayHeaderAreaProps['coach'],
  guides?: PlayHeaderAreaProps['guides'],
) {
  const mascot = guides?.mascot.active;
  const banner = resolveCompletedBanner(coach, guides?.mascot.happyClosedNested);
  return {
    messageKey: coach.bubbleKey ?? mascot?.bubbleKey ?? null,
    completedRecently: banner.completedRecently,
    completedMessageKey: banner.completedMessageKey,
    expression: resolveStripExpression(
      mascot?.expression,
      banner.completedRecently,
      coach.expression,
    ),
    showMascot: guides?.coachEnabled ?? true,
  };
}
