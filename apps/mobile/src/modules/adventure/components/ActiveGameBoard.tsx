import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { AdaptiveTuning, GameState } from '@fourandsquare/game-core';
import type { BoardIllumination, BoardEntranceAnimation } from '../../board/index.js';
import { BoardCanvas } from '../../board/index.js';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import { useAdventureTour } from '../hooks/useAdventureTour.js';
import type { AdventureLevel } from '../model/types.js';
import { AbandonDialog } from './AbandonDialog.js';
import { InGameBonusBar } from './InGameBonusBar.js';
import { OpponentIntroCard } from './OpponentIntroCard.js';
import { PlayHeaderArea } from './PlayHeaderArea.js';
import { useActiveGameBoard } from './useActiveGameBoard.js';
import { useBoardEntrance } from './useBoardEntrance.js';

export interface ActiveGameBoardProps {
  readonly level: AdventureLevel;
  readonly attemptId: string;
  readonly attemptCount: number;
  readonly defenseMalus: number;
  readonly adaptiveTuning?: AdaptiveTuning;
  readonly onGameOver: (state: GameState, metrics?: OnboardingAttemptMetrics) => void;
  readonly onBack: (isGameOver: boolean) => void;
  readonly onAbandonConfirm: (state: GameState) => void;
  readonly showAbandonDialog: boolean;
  readonly onCancelAbandon: () => void;
  readonly illumination?: BoardIllumination | null;
  readonly onTap?: () => void;
}

interface CanvasAreaProps {
  readonly game: ReturnType<typeof useActiveGameBoard>;
  readonly level: AdventureLevel;
  readonly isEntranceAnimating: boolean;
  readonly entranceAnimation?: BoardEntranceAnimation;
  readonly illumination?: BoardIllumination | null;
}

function CanvasArea({
  game,
  level,
  isEntranceAnimating,
  entranceAnimation,
  illumination,
}: CanvasAreaProps): ReactNode {
  const { session, coach, animations, handlePlay, opponentIntro, isGuidedTransitioning } = game;
  const disabled =
    session.aiThinking ||
    session.status !== 'playing' ||
    isEntranceAnimating ||
    opponentIntro.isPending ||
    isGuidedTransitioning;

  return (
    <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
      <BoardCanvas
        state={session.state}
        onPlay={handlePlay}
        showAids={level.showAids}
        disabled={disabled}
        isBonusTurn={session.isBonusTurn}
        lastAiMove={session.lastAiMove}
        hintPoint={coach.hintPoint}
        pulsingCells={coach.pulsingCells}
        animations={animations}
        illumination={illumination}
        entranceAnimation={entranceAnimation}
        stageFading={game.isGuidedStageFading}
      />
    </Box>
  );
}

function ActiveBonusBar({
  game,
}: {
  readonly game: ReturnType<typeof useActiveGameBoard>;
}): ReactNode {
  return (
    <InGameBonusBar
      session={game.session}
      isLockSelecting={game.bonuses.isLockSelecting}
      pendingLockPoint={game.bonuses.pendingLockPoint}
      onStartLock={game.bonuses.startLock}
      onConfirmLock={game.bonuses.confirmLock}
      onCancelLock={game.bonuses.cancelLock}
      onHintTriggered={game.bonuses.setBonusHintPoint}
      onHourglassTriggered={game.bonuses.triggerHourglass}
    />
  );
}

function ActiveAbandonDialog({
  props,
  session,
}: {
  readonly props: ActiveGameBoardProps;
  readonly session: ReturnType<typeof useActiveGameBoard>['session'];
}): ReactNode {
  return (
    <AbandonDialog
      open={props.showAbandonDialog}
      consumesLife={props.level.consumesLife}
      onCancel={props.onCancelAbandon}
      onConfirm={() => props.onAbandonConfirm(session.state)}
    />
  );
}

export function ActiveGameBoard(props: ActiveGameBoardProps): ReactNode {
  const { level, attemptId } = props;
  const { entranceAnimation, isEntranceAnimating } = useBoardEntrance(level.id, attemptId);
  const game = useActiveGameBoard({ ...props, isEntranceAnimating });

  useAdventureTour({
    level,
    gameState: game.session.state,
    hintPoint: game.coach.hintPoint,
    isEntranceAnimating,
  });

  return (
    <Box
      onClick={props.onTap}
      sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width: '100%' }}
    >
      <PlayHeaderArea
        props={props}
        session={game.session}
        coach={game.coach}
        guidedProgress={game.guidedProgress}
        isEntranceAnimating={isEntranceAnimating}
        isOpponentIntroPending={game.opponentIntro.isPending}
        showHourglassBonus={game.bonuses.showHourglassBonus}
      />
      <CanvasArea
        game={game}
        level={level}
        isEntranceAnimating={isEntranceAnimating}
        entranceAnimation={entranceAnimation}
        illumination={props.illumination}
      />
      {game.areBonusesEnabled && <ActiveBonusBar game={game} />}
      <OpponentIntroCard
        open={game.opponentIntro.isVisible}
        onDismiss={game.opponentIntro.dismiss}
      />
      <ActiveAbandonDialog props={props} session={game.session} />
    </Box>
  );
}
