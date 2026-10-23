import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { useGameSession } from '../../board/index.js';
import { BoardCanvas, TurnTimer } from '../../board/index.js';
import type { AdventureLevel } from '../model/types.js';
import { AbandonDialog } from './AbandonDialog.js';
import { CoachStrip } from './CoachStrip.js';
import { PlayConstraintBar } from './PlayConstraintBar.js';
import { PlayHeader } from './PlayHeader.js';
import { useActiveGameBoard } from './useActiveGameBoard.js';

export interface ActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptId: string;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly onGameOver: (state: ReturnType<typeof useGameSession>['state']) => void;
  readonly onBack: (isGameOver: boolean) => void;
  readonly onAbandonConfirm: (state: ReturnType<typeof useGameSession>['state']) => void;
  readonly showAbandonDialog: boolean;
  readonly onCancelAbandon: () => void;
}

function PlayHeaderArea({
  props,
  session,
  coach,
}: {
  readonly props: ActiveGameBoardProps;
  readonly session: ReturnType<typeof useActiveGameBoard>['session'];
  readonly coach: ReturnType<typeof useActiveGameBoard>['coach'];
}): ReactNode {
  const { level, onBack, onGameOver } = props;
  const isOver = session.state.endResult.isGameOver;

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
        onTimeUp={() => {
          onGameOver({
            ...session.state,
            endResult: { isGameOver: true, isVictory: false, reason: 'timeExhausted' },
          });
        }}
      />
      <TurnTimer
        activePlayer={session.state.activePlayer}
        turnDurationMs={10000}
        movesCount={session.state.movesCount}
        isChrono={level.config.mode === 'chronoTurn'}
        isGameOver={isOver}
      />
      <CoachStrip messageKey={coach.bubbleKey} completedRecently={coach.completedRecently} />
    </>
  );
}

export function ActiveGameBoard(props: ActiveGameBoardProps): ReactNode {
  const { level } = props;
  const { session, coach, animations, handlePlay } = useActiveGameBoard(props);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width: '100%' }}>
      <PlayHeaderArea props={props} session={session} coach={coach} />
      <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
        <BoardCanvas
          state={session.state}
          onPlay={handlePlay}
          showAids={level.showAids}
          disabled={session.aiThinking || session.status !== 'playing'}
          isBonusTurn={session.isBonusTurn}
          lastAiMove={session.lastAiMove}
          hintPoint={coach.hintPoint}
          animations={animations}
        />
      </Box>
      <AbandonDialog
        open={props.showAbandonDialog}
        consumesLife={level.consumesLife}
        onCancel={props.onCancelAbandon}
        onConfirm={() => props.onAbandonConfirm(session.state)}
      />
    </Box>
  );
}
