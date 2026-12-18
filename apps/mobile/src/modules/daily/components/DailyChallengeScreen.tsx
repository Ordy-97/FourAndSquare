import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import type { DailyPuzzleEntry } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { CoachStrip, EndGameBanner } from '../../adventure/index.js';
import { BoardCanvas } from '../../board/index.js';
import { useDailyChallengeSession } from '../hooks/useDailyChallengeSession.js';
import type { DailyStorageData } from '../model/schema.js';
import { getTodayDailyPuzzle } from '../services/dailyPoolLoader.js';
import { getDailyStorage } from '../storage/dailyStorage.js';
import { DailyPlayHeader } from './DailyPlayHeader.js';
import { DailyResultModal } from './DailyResultModal.js';

interface LoadedDailyState {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly initialStorage: DailyStorageData;
}

const CONTAINER_SX = {
  flex: 1,
  minHeight: 0,
  width: '100%',
  maxWidth: { xs: '100%', sm: 440 },
  minWidth: 360,
  mx: 'auto',
  display: 'flex',
  flexDirection: 'column',
  p: 1,
  pb: 'calc(var(--safe-area-bottom, 0px) + 8px)',
  overflow: 'hidden',
} as const;

function DailyBoardCanvasArea({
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
          disabled={vm.phase !== 'playing'}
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

function DailyBoardSession({ data }: { readonly data: LoadedDailyState }): ReactNode {
  const vm = useDailyChallengeSession(data);
  const { state } = vm.session;
  const maxMoves = vm.level.config.coups ?? data.puzzle.coups;
  const defeatReason = !vm.isVictory && state.movesCount >= maxMoves ? 'movesExceeded' : undefined;

  return (
    <Container maxWidth="xs" disableGutters sx={CONTAINER_SX} data-testid="daily-challenge-screen">
      <DailyPlayHeader
        dateKey={data.dateKey}
        targetSquares={vm.level.config.totalPoint}
        maxMoves={maxMoves}
        movesCount={state.movesCount}
        onBack={vm.goBack}
        onRestart={vm.handleRestart}
      />
      {vm.showCoachIntro && (
        <CoachStrip messageKey="daily.screen.coachIntro" expression="encouraging" showMascot />
      )}
      <DailyBoardCanvasArea vm={vm} defeatReason={defeatReason} />
      <DailyResultModal
        open={vm.phase === 'modal'}
        dateKey={data.dateKey}
        outcome={vm.outcome}
        solveRatePct={vm.solveRatePct}
        leaderboard={vm.leaderboard}
        onRetry={vm.handleRestart}
        onBackToMap={vm.goBack}
      />
    </Container>
  );
}

export function DailyChallengeScreen(): ReactNode {
  useTrackScreen('daily_challenge');
  const { t } = useTranslation();
  const [loaded, setLoaded] = useState<LoadedDailyState | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([getTodayDailyPuzzle(), getDailyStorage().load()]).then(
      ([{ dateKey, puzzle }, initialStorage]) => {
        if (active) setLoaded({ dateKey, puzzle, initialStorage });
      },
    );
    return () => {
      active = false;
    };
  }, []);

  if (!loaded) {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
        <Typography variant="body2" color="text.secondary">
          {t('daily.screen.loading')}
        </Typography>
      </Box>
    );
  }

  return <DailyBoardSession key={loaded.dateKey} data={loaded} />;
}
