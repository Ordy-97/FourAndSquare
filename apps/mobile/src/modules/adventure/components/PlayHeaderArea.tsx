import type { ReactNode } from 'react';
import { computeTideStatus } from '@fourandsquare/game-core';
import { TurnTimer } from '../../board/index.js';
import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import { CoachStrip } from './CoachStrip.js';
import { ObjectiveReminderLine } from './ObjectiveReminderLine.js';
import { PlayConstraintBar } from './PlayConstraintBar.js';
import { PlayHeader } from './PlayHeader.js';
import type { useActiveGameBoard } from './useActiveGameBoard.js';

export interface PlayHeaderAreaProps {
  readonly props: ActiveGameBoardProps;
  readonly session: ReturnType<typeof useActiveGameBoard>['session'];
  readonly coach: ReturnType<typeof useActiveGameBoard>['coach'];
  readonly isEntranceAnimating: boolean;
  readonly showHourglassBonus?: boolean;
}

function triggerTimeExhausted(
  session: PlayHeaderAreaProps['session'],
  onGameOver: ActiveGameBoardProps['onGameOver'],
) {
  onGameOver({
    ...session.state,
    endResult: { isGameOver: true, isVictory: false, reason: 'timeExhausted' },
  });
}

interface PlayTimerSectionProps {
  readonly level: ActiveGameBoardProps['level'];
  readonly session: PlayHeaderAreaProps['session'];
  readonly isEntranceAnimating: boolean;
  readonly showHourglassBonus?: boolean;
  readonly onGameOver: ActiveGameBoardProps['onGameOver'];
}

function PlayTimerSection({
  level,
  session,
  isEntranceAnimating,
  showHourglassBonus,
  onGameOver,
}: PlayTimerSectionProps): ReactNode {
  const isOver = session.state.endResult.isGameOver;
  const isAiActive = session.state.activePlayer !== 'player1' || session.aiThinking;
  const isClockPaused = isEntranceAnimating || isAiActive;
  const tideStatus = computeTideStatus(
    level.config,
    session.state.tideTurnCount ?? 0,
    session.state.tideLevel ?? 0,
    session.state.movesCount + 1,
  );

  return (
    <>
      <PlayConstraintBar
        config={level.config}
        movesCount={session.state.movesCount}
        isGameOver={isOver}
        paused={isClockPaused}
        addedSeconds={session.bonusState.addedTimeSeconds}
        showHourglassBonus={showHourglassBonus}
        tideTurnsUntilNext={tideStatus?.turnsUntilNext}
        onTimeUp={() => triggerTimeExhausted(session, onGameOver)}
      />
      <TurnTimer
        activePlayer={session.state.activePlayer}
        turnDurationMs={10000}
        movesCount={session.state.movesCount}
        isChrono={level.config.mode === 'chronoTurn'}
        isGameOver={isOver}
        isPaused={isEntranceAnimating || session.bonusState.turnTimerDisabled}
      />
    </>
  );
}

export function PlayHeaderArea({
  props,
  session,
  coach,
  isEntranceAnimating,
  showHourglassBonus,
}: PlayHeaderAreaProps): ReactNode {
  const { level, onBack, onGameOver } = props;
  const isOver = session.state.endResult.isGameOver;
  const isAiActive = session.state.activePlayer !== 'player1' || session.aiThinking;
  const isClockPaused = isEntranceAnimating || isAiActive;

  return (
    <>
      <PlayHeader
        level={level}
        onBack={() => onBack(isOver)}
        activePlayer={session.state.activePlayer}
      />
      <PlayTimerSection
        level={level}
        session={session}
        isEntranceAnimating={isEntranceAnimating}
        showHourglassBonus={showHourglassBonus}
        onGameOver={onGameOver}
      />
      <ObjectiveReminderLine
        level={level}
        gameState={session.state}
        isGameOver={isOver}
        paused={isClockPaused}
        isTutorialActive={coach.isTutorialActive}
      />
      <CoachStrip messageKey={coach.bubbleKey} completedRecently={coach.completedRecently} />
    </>
  );
}
