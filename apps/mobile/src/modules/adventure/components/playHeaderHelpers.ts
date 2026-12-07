import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import type { MascotExpression } from './MascotAvatar.js';
import type { useActiveGameBoard } from './useActiveGameBoard.js';
import { describeObjective } from '../services/objective.js';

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
  readonly isObjectiveModalOpen?: boolean;
  readonly onObjectiveModalOpenChange?: (open: boolean) => void;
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

function hasBlockingOverlay(areaProps: PlayHeaderAreaProps): boolean {
  const { isEntranceAnimating, isOpponentIntroPending, isCoachWelcomePending, guides } = areaProps;
  return [
    isEntranceAnimating,
    isOpponentIntroPending,
    isCoachWelcomePending,
    guides?.newRule.isPending,
    guides?.newRule.isOpen,
    areaProps.props.showAbandonDialog,
    areaProps.isObjectiveModalOpen,
  ].some(Boolean);
}

export function resolveClockPaused(areaProps: PlayHeaderAreaProps): {
  readonly isOver: boolean;
  readonly isPausedBase: boolean;
  readonly isClockPaused: boolean;
} {
  const { session } = areaProps;
  const isOver = session.state.endResult.isGameOver;
  const isBlocked = hasBlockingOverlay(areaProps);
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

function resolveOpeningObjective(params: {
  readonly directKey: string | null;
  readonly showMascot: boolean;
  readonly isGameOver: boolean;
  readonly movesCount: number;
  readonly isTutorialActive: boolean;
  readonly level: ActiveGameBoardProps['level'];
}) {
  const active =
    !params.directKey &&
    params.showMascot &&
    !params.isGameOver &&
    params.movesCount === 0 &&
    !params.isTutorialActive;
  return active ? describeObjective(params.level.config) : null;
}

function resolveCoachDisplayMessage(params: {
  readonly directKey: string | null;
  readonly showMascot: boolean;
  readonly isGameOver: boolean;
  readonly movesCount: number;
  readonly isTutorialActive: boolean;
  readonly level: ActiveGameBoardProps['level'];
}) {
  if (params.directKey) return { messageKey: params.directKey, openingObj: null };
  const openingObj = resolveOpeningObjective(params);
  return {
    messageKey: openingObj ? openingObj.translationKey : null,
    openingObj,
  };
}

function resolveCoachInputs(guides?: PlayHeaderAreaProps['guides']) {
  return {
    mascot: guides?.mascot.active,
    happyClosedNested: guides?.mascot.happyClosedNested,
    showMascot: guides?.coachEnabled ?? true,
  };
}

export function resolveCoachStripProps(params: {
  readonly coach: PlayHeaderAreaProps['coach'];
  readonly guides?: PlayHeaderAreaProps['guides'];
  readonly level: ActiveGameBoardProps['level'];
  readonly movesCount: number;
  readonly isGameOver: boolean;
}) {
  const { coach, guides, level, movesCount, isGameOver } = params;
  const { mascot, happyClosedNested, showMascot } = resolveCoachInputs(guides);
  const banner = resolveCompletedBanner(coach, happyClosedNested);
  const directKey = coach.bubbleKey ?? mascot?.bubbleKey ?? null;
  const msg = resolveCoachDisplayMessage({
    directKey,
    showMascot,
    isGameOver,
    movesCount,
    isTutorialActive: coach.isTutorialActive,
    level,
  });
  const baseExpr = msg.openingObj ? 'encouraging' : coach.expression;
  return {
    messageKey: msg.messageKey,
    messageParams: msg.openingObj?.params,
    completedRecently: banner.completedRecently,
    completedMessageKey: banner.completedMessageKey,
    expression: resolveStripExpression(mascot?.expression, banner.completedRecently, baseExpr),
    showMascot,
  };
}

export function resolveHeaderCoachStripProps(areaProps: PlayHeaderAreaProps) {
  return resolveCoachStripProps({
    coach: areaProps.coach,
    guides: areaProps.guides,
    level: areaProps.props.level,
    movesCount: areaProps.session.state.movesCount,
    isGameOver: areaProps.session.state.endResult.isGameOver,
  });
}
