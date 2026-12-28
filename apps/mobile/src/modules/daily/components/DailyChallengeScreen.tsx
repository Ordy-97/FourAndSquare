import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { getDailyFamilySpec, type DailyPuzzleEntry } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { CoachStrip, EndGameBanner } from '../../adventure/index.js';
import { BoardCanvas } from '../../board/index.js';
import { useDailyChallengeSession } from '../hooks/useDailyChallengeSession.js';
import type { DailyStorageData } from '../model/schema.js';
import { getTodayDailyPuzzle } from '../services/dailyPoolLoader.js';
import { getDailyStorage } from '../storage/dailyStorage.js';
import { DailyFamilyRuleCard } from './DailyFamilyRuleCard.js';
import { DailyPlayHeader } from './DailyPlayHeader.js';
import { DailyResultModal } from './DailyResultModal.js';

interface LoadedDailyState {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly isDiscoveryDay: boolean;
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

function DailyBoardSession({ data }: { readonly data: LoadedDailyState }): ReactNode {
  const vm = useDailyChallengeSession(data);
  const maxMoves = vm.level.config.coups ?? data.puzzle.coups;
  const defeatReason =
    !vm.isVictory && vm.session.state.movesCount >= maxMoves ? 'movesExceeded' : undefined;
  const coachKey = vm.showFamilyCoach
    ? getDailyFamilySpec(data.puzzle.families[0] ?? 'classicTight').coachKey
    : vm.showCoachIntro
      ? 'daily.screen.coachIntro'
      : null;
  return (
    <Container maxWidth="xs" disableGutters sx={CONTAINER_SX} data-testid="daily-challenge-screen">
      <DailyPlayHeader
        dateKey={data.dateKey}
        families={data.puzzle.families}
        levelConfig={vm.level.config}
        maxMoves={maxMoves}
        movesCount={vm.session.state.movesCount}
        canShowHint={vm.canShowHint}
        hintUsed={vm.hintUsed}
        onHint={vm.handleHint}
        onBack={vm.goBack}
        onRestart={vm.handleRestart}
      />
      {coachKey && <CoachStrip messageKey={coachKey} expression="encouraging" showMascot />}
      <DailyBoardCanvasArea vm={vm} defeatReason={defeatReason} />
      {vm.showRuleCard && (
        <DailyFamilyRuleCard
          families={data.puzzle.families}
          isDiscoveryDay={data.isDiscoveryDay}
          onContinue={vm.handleDismissRuleCard}
        />
      )}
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
      ([ctx, initialStorage]) => {
        if (active) {
          setLoaded({
            dateKey: ctx.dateKey,
            puzzle: ctx.puzzle,
            isDiscoveryDay: ctx.isDiscoveryDay,
            initialStorage,
          });
        }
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
