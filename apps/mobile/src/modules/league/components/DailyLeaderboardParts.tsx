import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useTranslation } from 'react-i18next';
import { CosmeticAvatarFrame, EquippedTitleAndBadges } from '../../cosmetics/index.js';
import {
  formatDailyDuration,
  type DailyLeaderboardEntry,
  type DailyLeaderboardResult,
} from '../../daily/index.js';
import styles from './LeagueLeaderboardList.module.scss';

export function formatAttemptsLabel(
  count: number,
  t: (k: string, opts?: Record<string, unknown>) => string,
): string {
  const key = count === 1 ? 'league.dailyTab.attemptsShort' : 'league.dailyTab.attemptsShortPlural';
  return t(key, { count });
}

export function DailyIdentityReminders({
  result,
}: {
  readonly result: DailyLeaderboardResult;
}): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  if (result.signedIn && result.hasPseudo) return null;
  if (!result.signedIn) {
    return (
      <Alert
        severity="info"
        data-testid="daily-leaderboard-signin-reminder"
        action={
          <Button size="small" onClick={() => void navigate('/settings')}>
            {t('league.signInCta')}
          </Button>
        }
      >
        {t('league.dailyTab.reminderSignInHint')}
      </Alert>
    );
  }
  return (
    <Alert
      severity="info"
      data-testid="daily-leaderboard-pseudo-reminder"
      action={
        <Button size="small" onClick={() => void navigate('/online')}>
          {t('league.dailyTab.goOnlineCta')}
        </Button>
      }
    >
      {t('league.dailyTab.reminderPseudoHint')}
    </Alert>
  );
}

function DailyRowTrailing({ entry }: { readonly entry: DailyLeaderboardEntry }): ReactNode {
  const { t } = useTranslation();
  const attemptsLabel = formatAttemptsLabel(entry.attempts, t);
  const tail =
    entry.totalTimeMs > 0
      ? formatDailyDuration(entry.totalTimeMs)
      : `${entry.moves} ${t('league.dailyTab.movesShort')}`;
  return (
    <Stack alignItems="flex-end" spacing={0.1} sx={{ flexShrink: 0 }}>
      <Typography variant="caption" fontWeight={800}>
        {attemptsLabel} · {tail}
      </Typography>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25 }}>
        <StarRoundedIcon sx={{ fontSize: 14, color: 'warning.main' }} />
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {entry.stars}/3
        </Typography>
      </Box>
    </Stack>
  );
}

export function DailyEntryRow({ entry }: { readonly entry: DailyLeaderboardEntry }): ReactNode {
  const { t } = useTranslation();
  const displayName =
    entry.pseudo?.trim() || `${t('league.dailyTab.anonymousPlayer')} #${entry.rank}`;
  return (
    <Box
      className={entry.isMe ? `${styles.row} ${styles.selfRow}` : styles.row}
      data-testid={`daily-lb-row-${entry.rank}`}
      data-self={entry.isMe ? 'true' : 'false'}
    >
      <Typography variant="body2" fontWeight={800} sx={{ minWidth: 24, textAlign: 'center' }}>
        {entry.rank}
      </Typography>
      <CosmeticAvatarFrame
        avatarSeed={entry.avatarSeed ?? `daily-${entry.rank}`}
        frameId={entry.equippedCosmetics?.frame ?? null}
        displayName={displayName}
        size={36}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Typography variant="body2" fontWeight={entry.isMe ? 800 : 600} noWrap>
            {displayName}
          </Typography>
          {entry.isMe && <Chip size="small" color="primary" label={t('league.youBadge')} />}
        </Box>
        <EquippedTitleAndBadges equipped={entry.equippedCosmetics} />
      </Box>
      <DailyRowTrailing entry={entry} />
    </Box>
  );
}
