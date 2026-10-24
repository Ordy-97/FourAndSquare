import type { ReactNode } from 'react';
import { TurnTimer } from '../../board/index.js';
import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import { CoachStrip } from './CoachStrip.js';
import { PlayConstraintBar } from './PlayConstraintBar.js';
import { PlayHeader } from './PlayHeader.js';
import type { useActiveGameBoard } from './useActiveGameBoard.js';

export interface PlayHeaderAreaProps {
  readonly props: ActiveGameBoardProps;
  readonly session: ReturnType<typeof useActiveGameBoard>['session'];
  readonly coach: ReturnType<typeof useActiveGameBoard>['coach'];
  readonly isEntranceAnimating: boolean;
}

export function PlayHeaderArea({
  props,
  session,
  coach,
  isEntranceAnimating,
}: PlayHeaderAreaProps): ReactNode {
  const { level, onBack, onGameOver } = props;
  const isOver = session.state.endResult.isGameOver;
  const handleTimeUp = () => {
    onGameOver({
      ...session.state,
      endResult: { isGameOver: true, isVictory: false, reason: 'timeExhausted' },
    });
  };

  return (
    <>
      <PlayHeader
        level={level}
        onBack={() => onBack(isOver)}
        activePlayer={session.state.activePlayer}
      />
      <PlayConstraintBar
        config={level.config}
        movesCount={session.state.movesCount}
        isGameOver={isOver}
        paused={isEntranceAnimating}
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
      <CoachStrip messageKey={coach.bubbleKey} completedRecently={coach.completedRecently} />
    </>
  );
}
