import type { ReactNode } from 'react';
import { computeTideStatus } from '@fourandsquare/game-core';
import { TurnTimer } from '../../board/index.js';
import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import { CoachStrip } from './CoachStrip.js';
import { ObjectiveProgress } from './objective-progress/index.js';
import { PlayConstraintBar } from './PlayConstraintBar.js';
import { PlayHeader } from './PlayHeader.js';
import {
  resolveClockPaused,
  resolveCoachStripProps,
  triggerTimeExhausted,
  type PlayHeaderAreaProps,
} from './playHeaderHelpers.js';
import { TurnPillsBar } from './TurnPillsBar.js';

export type { PlayHeaderAreaProps };

function PlayTimerSection(p: {
  readonly level: ActiveGameBoardProps['level'];
  readonly session: PlayHeaderAreaProps['session'];
  readonly isClockPaused: boolean;
  readonly showHourglassBonus?: boolean;
  readonly onTimeUp: () => void;
}): ReactNode {
  const { config } = p.level;
  const { state, bonusState } = p.session;
  const isOver = state.endResult.isGameOver;
  const tide = computeTideStatus(
    config,
    state.tideTurnCount ?? 0,
    state.tideLevel ?? 0,
    state.movesCount + 1,
  );
  return (
    <>
      <PlayConstraintBar
        config={config}
        movesCount={state.movesCount}
        isGameOver={isOver}
        paused={p.isClockPaused}
        addedSeconds={bonusState.addedTimeSeconds}
        showHourglassBonus={p.showHourglassBonus}
        tideTurnsUntilNext={tide?.turnsUntilNext}
        hideCoupsAndTime
        onTimeUp={p.onTimeUp}
      />
      <TurnTimer
        activePlayer={state.activePlayer}
        turnDurationMs={10000}
        movesCount={state.movesCount}
        isChrono={config.mode === 'chronoTurn'}
        isGameOver={isOver}
        isPaused={p.isClockPaused || bonusState.turnTimerDisabled}
      />
    </>
  );
}

export function PlayHeaderArea(areaProps: PlayHeaderAreaProps): ReactNode {
  const { props, session, coach, guides, guidedProgress, showHourglassBonus } = areaProps;
  const { level, onBack, onGameOver } = props;
  const { isOver, isPausedBase, isClockPaused } = resolveClockPaused(areaProps);
  const onTimeUp = () => triggerTimeExhausted(session, onGameOver);
  const stripProps = resolveCoachStripProps(coach, guides);

  return (
    <>
      <PlayHeader level={level} onBack={() => onBack(isOver)} guidedProgress={guidedProgress} />
      {!level.config.only && (
        <TurnPillsBar
          state={session.state}
          aiThinking={session.aiThinking}
          isBonusTurn={session.isBonusTurn}
        />
      )}
      <ObjectiveProgress
        level={level}
        gameState={session.state}
        isGameOver={isOver}
        paused={isClockPaused}
        addedSeconds={session.bonusState.addedTimeSeconds}
        showHourglassBonus={showHourglassBonus}
        onTimeUp={onTimeUp}
        onReviewRule={guides?.newRule.hasPrimaryRule ? guides.newRule.openReview : undefined}
      />
      <PlayTimerSection
        level={level}
        session={session}
        isClockPaused={isPausedBase}
        showHourglassBonus={showHourglassBonus}
        onTimeUp={onTimeUp}
      />
      <CoachStrip {...stripProps} />
    </>
  );
}
