import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { AdaptiveTuning, GameState } from '@fourandsquare/game-core';
import type { BoardEntranceAnimation, BoardIllumination } from '../../board/index.js';
import { BoardCanvas } from '../../board/index.js';
import { useAdventureTour } from '../hooks/useAdventureTour.js';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import type { SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { ActiveBoardOverlays, ActiveBonusBar } from './ActiveBoardOverlays.js';
import { EndGameBanner } from './EndGameBanner.js';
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
  readonly sequencePhase?: SequencePhase;
  readonly playResult?: ApplyLevelResultOutput | null;
  readonly onOpenResultModal?: () => void;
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
    lockThreatPoints: game.bonuses.lockThreatPoints,
    isEntranceAnimating,
    isOpponentIntroPending: game.opponentIntro.isPending,
    isCoachWelcomePending: game.coachWelcome.isPending,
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
        suppressCanvasTacticalLabel
      />
    </Box>
  );
}

function renderFooterAction(
  props: ActiveGameBoardProps,
  game: ReturnType<typeof useActiveGameBoard>,
): ReactNode {
  const showBanner =
    Boolean(props.playResult) &&
    (props.sequencePhase === 'illuminate' || props.sequencePhase === 'review');
  if (showBanner && props.playResult && props.onOpenResultModal) {
    return (
      <EndGameBanner
        isVictory={props.playResult.isVictory}
        defeatReason={props.playResult.defeatReason}
        gameState={game.session.state}
        level={props.level}
        onContinue={props.onOpenResultModal}
      />
    );
  }
  return game.areBonusesEnabled ? <ActiveBonusBar game={game} /> : null;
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
        activeReaction={game.activeReaction}
        isEntranceAnimating={isEntranceAnimating}
        isOpponentIntroPending={game.opponentIntro.isPending}
        isCoachWelcomePending={game.coachWelcome.isPending}
        showHourglassBonus={game.bonuses.showHourglassBonus}
      />
      <CanvasArea
        game={game}
        level={level}
        isEntranceAnimating={isEntranceAnimating}
        entranceAnimation={entranceAnimation}
        illumination={props.illumination}
      />
      {renderFooterAction(props, game)}
      <ActiveBoardOverlays props={props} game={game} />
    </Box>
  );
}
