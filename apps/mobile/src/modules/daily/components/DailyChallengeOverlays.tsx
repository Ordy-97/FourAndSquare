import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { DailyPuzzleEntry } from '@fourandsquare/game-core';
import { EndGameBanner } from '../../adventure/index.js';
import { BoardCanvas } from '../../board/index.js';
import type { useDailyChallengeSession } from '../hooks/useDailyChallengeSession.js';
import { DailyFamilyRuleCard } from './DailyFamilyRuleCard.js';
import { DailyResultModal } from './DailyResultModal.js';

export function DailyBoardCanvasArea({
  vm,
  defeatReason,
}: {
  readonly vm: ReturnType<typeof useDailyChallengeSession>;
  readonly defeatReason: 'movesExceeded' | undefined;
}): ReactNode {
  const { state } = vm.session;
  return (
    <>
      <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
        <BoardCanvas
          state={state}
          onPlay={vm.handlePlay}
          showAids={false}
          animations={vm.animations}
          illumination={vm.illumination}
          hintPoint={vm.hintPoint}
          disabled={vm.phase !== 'playing' || vm.showRuleCard}
          suppressCanvasTacticalLabel
        />
      </Box>
      {vm.phase === 'illuminate' && (
        <EndGameBanner
          isVictory={vm.isVictory}
          defeatReason={defeatReason}
          gameState={state}
          level={vm.level}
        />
      )}
    </>
  );
}

export function DailySessionOverlays({
  dateKey,
  puzzle,
  isDiscoveryDay,
  vm,
}: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly isDiscoveryDay: boolean;
  readonly vm: ReturnType<typeof useDailyChallengeSession>;
}): ReactNode {
  return (
    <>
      {vm.showRuleCard && (
        <DailyFamilyRuleCard
          families={puzzle.families}
          isDiscoveryDay={isDiscoveryDay}
          onContinue={vm.handleDismissRuleCard}
        />
      )}
      <DailyResultModal
        open={vm.phase === 'modal'}
        dateKey={dateKey}
        outcome={vm.outcome}
        solveRatePct={vm.solveRatePct}
        leaderboard={vm.leaderboard}
        onRetry={vm.handleRestart}
        onBackToMap={vm.goBack}
      />
    </>
  );
}
