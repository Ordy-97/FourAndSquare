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
  resolveHeaderCoachStripProps,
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
        turnDurationMs={(config.turnTimer ?? 10) * 1000}
        movesCount={state.movesCount}
        isChrono={config.mode === 'chronoTurn'}
        isGameOver={isOver}
        isPaused={p.isClockPaused || bonusState.turnTimerDisabled}
      />
    </>
  );
}

function resolveHeaderEndState(
  playResult: ActiveGameBoardProps['playResult'],
  session: PlayHeaderAreaProps['session'],
  isOver: boolean,
  isClockPaused: boolean,
) {
  const effectiveOver = Boolean(playResult) || isOver;
  const effectiveVictory = playResult ? playResult.isVictory : session.state.endResult.isVictory;
  const endOutcome = (effectiveOver ? (effectiveVictory ? 'victory' : 'defeat') : null) as
    'victory' | 'defeat' | null;
  return { effectiveOver, endOutcome, isPaused: isClockPaused || Boolean(playResult) };
}

function PlayTopSection(p: {
  readonly areaProps: PlayHeaderAreaProps;
  readonly endState: ReturnType<typeof resolveHeaderEndState>;
  readonly onTimeUp: () => void;
}): ReactNode {
  const { level, onBack } = p.areaProps.props;
  const { session, guides, guidedProgress, showHourglassBonus } = p.areaProps;
  return (
    <>
      <PlayHeader
        level={level}
        onBack={() => onBack(p.endState.effectiveOver)}
        guidedProgress={guidedProgress}
      />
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
        history={session.history}
        bonusUsed={session.bonusState.bonusUsed}
        isGameOver={p.endState.effectiveOver}
        paused={p.endState.isPaused}
        addedSeconds={session.bonusState.addedTimeSeconds}
        showHourglassBonus={showHourglassBonus}
        endOutcome={p.endState.endOutcome}
        onTimeUp={p.onTimeUp}
        onReviewRule={guides?.newRule.hasPrimaryRule ? guides.newRule.openReview : undefined}
        onDialogOpenChange={p.areaProps.onObjectiveModalOpenChange}
      />
    </>
  );
}

export function PlayHeaderArea(areaProps: PlayHeaderAreaProps): ReactNode {
  const { props, session, showHourglassBonus } = areaProps;
  const { level, onGameOver } = props;
  const { isOver, isPausedBase, isClockPaused } = resolveClockPaused(areaProps);
  const endState = resolveHeaderEndState(props.playResult, session, isOver, isClockPaused);
  const onTimeUp = () => triggerTimeExhausted(session, onGameOver);

  return (
    <>
      <PlayTopSection areaProps={areaProps} endState={endState} onTimeUp={onTimeUp} />
      <PlayTimerSection
        level={level}
        session={session}
        isClockPaused={isPausedBase}
        showHourglassBonus={showHourglassBonus}
        onTimeUp={onTimeUp}
      />
      <CoachStrip {...resolveHeaderCoachStripProps(areaProps)} />
    </>
  );
}
