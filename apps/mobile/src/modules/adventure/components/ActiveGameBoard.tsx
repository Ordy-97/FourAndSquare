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
import { NewRuleSheet } from './NewRuleSheet/index.js';
import { OpponentIntroCard } from './OpponentIntroCard.js';
import { PlayHeaderArea } from './PlayHeaderArea.js';
import { useActiveGameBoard } from './useActiveGameBoard.js';
import { useBoardEntrance } from './useBoardEntrance.js';
import { resolveCanvasDisplayState } from './useBoardInteractiveGuides.js';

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
  const view = resolveCanvasDisplayState({
    session: game.session,
    coach: game.coach,
    guides: game.guides,
    handlePlay: game.handlePlay,
    isEntranceAnimating,
    isOpponentIntroPending: game.opponentIntro.isPending,
    isGuidedTransitioning: game.isGuidedTransitioning,
  });

  return (
    <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
      <BoardCanvas
        {...view}
        showAids={level.showAids}
        animations={game.animations}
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

function ActiveBoardOverlays({
  props,
  game,
}: {
  readonly props: ActiveGameBoardProps;
  readonly game: ReturnType<typeof useActiveGameBoard>;
}): ReactNode {
  return (
    <>
      <NewRuleSheet
        variantId={game.guides.newRule.activeVariant}
        open={game.guides.newRule.isOpen}
        onConfirm={game.guides.newRule.dismiss}
      />
      <OpponentIntroCard
        open={game.opponentIntro.isVisible}
        onDismiss={game.opponentIntro.dismiss}
      />
      <AbandonDialog
        open={props.showAbandonDialog}
        consumesLife={props.level.consumesLife}
        onCancel={props.onCancelAbandon}
        onConfirm={() => props.onAbandonConfirm(game.session.state)}
      />
    </>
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
        guides={game.guides}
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
      {game.areBonusesEnabled && !game.guides.nestedDemo.isActive && <ActiveBonusBar game={game} />}
      <ActiveBoardOverlays props={props} game={game} />
    </Box>
  );
}
