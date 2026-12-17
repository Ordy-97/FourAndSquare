import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { toUtcDateKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import {
  fetchDailyLeaderboard,
  formatDailyDuration,
  getDailyClock,
  getDailyStorage,
  submitDailyResult,
  type DailyLeaderboardResult,
} from '../../daily/index.js';
import {
  DailyEntryRow,
  DailyIdentityReminders,
  formatAttemptsLabel,
} from './DailyLeaderboardParts.js';
import styles from './LeagueLeaderboardList.module.scss';

async function syncTodayLocalDailyResult(): Promise<void> {
  const todayKey = toUtcDateKey(getDailyClock().now());
  const local = await getDailyStorage().load();
  const rec = local.history[todayKey];
  if (!rec) return;
  await submitDailyResult({
    dailyDate: todayKey,
    solved: true,
    moves: rec.moves,
    stars: rec.stars as 1 | 2 | 3,
    attempts: rec.attemptsToWin,
    totalTimeMs: rec.totalTimeMs ?? 1000,
  });
}

function DailyEmptyCard({ onPlayDaily }: { readonly onPlayDaily: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper sx={{ p: 3, textAlign: 'center' }} data-testid="daily-leaderboard-empty">
      <Typography variant="subtitle1" fontWeight={800}>
        {t('league.dailyTab.emptyTitle')}
      </Typography>
      <Typography variant="body2" color="text.secondary" mt={0.5} mb={2}>
        {t('league.dailyTab.emptyHint')}
      </Typography>
      <Button variant="contained" onClick={onPlayDaily}>
        {t('league.dailyTab.playDailyCta')}
      </Button>
    </Paper>
  );
}

function DailyLeaderboardContent({
  result,
  onPlayDaily,
}: {
  readonly result: DailyLeaderboardResult;
  readonly onPlayDaily: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack spacing={1.5} data-testid="daily-leaderboard-tab">
      <Typography variant="caption" color="text.secondary" fontWeight={700}>
        {t('league.dailyTab.subtitle', { date: result.date, count: result.totalCount })}
      </Typography>
      <DailyIdentityReminders result={result} />
      {result.me && (
        <Alert severity="success" data-testid="daily-leaderboard-me-banner">
          {t('league.dailyTab.myRankSummary', {
            rank: result.me.rank,
            total: result.totalCount,
            attempts: formatAttemptsLabel(result.me.attempts, t),
            time:
              result.me.totalTimeMs > 0
                ? formatDailyDuration(result.me.totalTimeMs)
                : `${result.me.moves} ${t('league.dailyTab.movesShort')}`,
          })}
        </Alert>
      )}
      {result.entries.length === 0 ? (
        <DailyEmptyCard onPlayDaily={onPlayDaily} />
      ) : (
        <Box className={styles.listRoot} data-testid="daily-leaderboard-list">
          {result.entries.map((entry) => (
            <DailyEntryRow key={`${entry.rank}-${entry.totalTimeMs}`} entry={entry} />
          ))}
        </Box>
      )}
    </Stack>
  );
}

function useDailyLeaderboardState() {
  const [state, setState] = useState<{
    readonly status: 'loading' | 'loaded' | 'error';
    readonly result: DailyLeaderboardResult | null;
  }>({ status: 'loading', result: null });

  const loadBoard = useCallback(async () => {
    setState((prev) => ({ status: 'loading', result: prev.result }));
    await syncTodayLocalDailyResult();
    const result = await fetchDailyLeaderboard();
    setState(result ? { status: 'loaded', result } : { status: 'error', result: null });
  }, []);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  return { state, loadBoard };
}

export function DailyLeaderboardTab(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state, loadBoard } = useDailyLeaderboardState();

  if (state.status === 'loading' && !state.result) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (state.status === 'error' || !state.result) {
    return (
      <Alert
        severity="warning"
        action={
          <Button size="small" onClick={() => void loadBoard()}>
            {t('league.retry')}
          </Button>
        }
      >
        {t('league.dailyTab.loadError')}
      </Alert>
    );
  }
  return (
    <DailyLeaderboardContent result={state.result} onPlayDaily={() => void navigate('/daily')} />
  );
}
