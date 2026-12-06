import type { ReactNode } from 'react';
import type { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { ActiveGameBoard } from './ActiveGameBoard.js';

export function getBoardIllumination(
  phase: ReturnType<typeof useResultSequence>['phase'],
  playResult: ReturnType<typeof useAdventurePlayLoop>['playResult'],
  progress: number,
) {
  const active = phase === 'illuminate' || phase === 'review';
  if (!active || !playResult) return null;
  return {
    winner: playResult.isVictory ? ('player1' as const) : ('player2' as const),
    progress: phase === 'review' ? 1 : progress,
    isVictory: playResult.isVictory,
  };
}

export function ActiveGameBoardContainer({
  loop,
  level,
  sequence,
  illumination,
}: {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly sequence: ReturnType<typeof useResultSequence>;
  readonly illumination: ReturnType<typeof getBoardIllumination>;
}): ReactNode {
  return (
    <ActiveGameBoard
      key={loop.attemptId}
      level={level}
      attemptId={loop.attemptId}
      attemptCount={loop.attemptCount}
      defenseMalus={loop.defenseMalus}
      adaptiveTuning={loop.adaptiveTuning}
      onGameOver={loop.handleGameOver}
      onBack={loop.requestBack}
      onAbandonConfirm={loop.confirmAbandon}
      showAbandonDialog={loop.showAbandonDialog}
      onCancelAbandon={loop.cancelAbandon}
      illumination={illumination}
      sequencePhase={sequence.phase}
      playResult={loop.playResult}
      onOpenResultModal={sequence.openResultModal}
      onTap={() => {
        if (sequence.isIlluminating) sequence.skip();
      }}
    />
  );
}
