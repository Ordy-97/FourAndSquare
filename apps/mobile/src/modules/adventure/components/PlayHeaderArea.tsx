import type { ReactNode } from 'react';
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
}

function PlayTimerSection({
  level,
  session,
  isEntranceAnimating,
  onGameOver,
}: {
  readonly level: ActiveGameBoardProps['level'];
  readonly session: PlayHeaderAreaProps['session'];
  readonly isEntranceAnimating: boolean;
  readonly onGameOver: ActiveGameBoardProps['onGameOver'];
}): ReactNode {
  const isOver = session.state.endResult.isGameOver;
  const isAiActive = session.state.activePlayer !== 'player1' || session.aiThinking;
  const isClockPaused = isEntranceAnimating || isAiActive;
  const handleTimeUp = () => {
    onGameOver({
      ...session.state,
      endResult: { isGameOver: true, isVictory: false, reason: 'timeExhausted' },
    });
  };
  return (
    <>
      <PlayConstraintBar
        config={level.config}
        movesCount={session.state.movesCount}
        isGameOver={isOver}
        paused={isClockPaused}
        onTimeUp={handleTimeUp}
      />
      <TurnTimer
        activePlayer={session.state.activePlayer}
        turnDurationMs={10000}
        movesCount={session.state.movesCount}
        isChrono={level.config.mode === 'chronoTurn'}
        isGameOver={isOver}
        isPaused={isEntranceAnimating}
      />
    </>
  );
}

export function PlayHeaderArea({
  props,
  session,
  coach,
  isEntranceAnimating,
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
