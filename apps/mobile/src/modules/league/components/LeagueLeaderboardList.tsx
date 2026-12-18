import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import {
  computeMemberZone,
  type LeagueDivisionId,
  type LeagueZone,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { CosmeticAvatarFrame, EquippedTitleAndBadges } from '../../cosmetics/index.js';
import type { LeagueMemberEntry } from '../model/schema.js';
import styles from './LeagueLeaderboardList.module.scss';

function ZoneArrowIcon({ zone }: { readonly zone: LeagueZone }): ReactNode {
  const { t } = useTranslation();
  if (zone === 'promotion') {
    return (
      <span className={styles.promoIcon} aria-label={t('league.promotionZone')}>
        <ArrowUpwardIcon fontSize="small" data-testid="league-zone-arrow-up" />
      </span>
    );
  }
  if (zone === 'relegation') {
    return (
      <span className={styles.relegIcon} aria-label={t('league.relegationZone')}>
        <ArrowDownwardIcon fontSize="small" data-testid="league-zone-arrow-down" />
      </span>
    );
  }
  return null;
}

function resolveRowClass(zone: LeagueZone, isSelf: boolean): string {
  const classes = [styles.row];
  if (zone === 'promotion') classes.push(styles.promoRow);
  else if (zone === 'relegation') classes.push(styles.relegRow);
  if (isSelf) classes.push(styles.selfRow);
  return classes.join(' ');
}

function RowIdentity({
  entry,
  displayName,
  isSelf,
}: {
  readonly entry: LeagueMemberEntry;
  readonly displayName: string;
  readonly isSelf: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const eq = entry.equippedCosmetics;
  const frameId = typeof eq.frame === 'string' ? eq.frame : null;
  const titleId = typeof eq.title === 'string' ? eq.title : null;
  const badges = Array.isArray(eq.badges) ? (eq.badges as string[]) : [];
  return (
    <>
      <CosmeticAvatarFrame
        avatarSeed={entry.avatarSeed ?? entry.playerId}
        frameId={frameId}
        displayName={displayName}
        size={36}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Typography variant="body2" fontWeight={isSelf ? 800 : 600} noWrap>
            {displayName}
          </Typography>
          {isSelf && <Chip size="small" color="primary" label={t('league.youBadge')} />}
        </Box>
        <EquippedTitleAndBadges equipped={{ title: titleId, badges }} />
      </Box>
    </>
  );
}

function LeaderboardRow({
  entry,
  zone,
  isSelf,
}: {
  readonly entry: LeagueMemberEntry;
  readonly zone: LeagueZone;
  readonly isSelf: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const displayName = entry.pseudo?.trim() || `#${entry.rank}`;
  return (
    <Box
      className={resolveRowClass(zone, isSelf)}
      data-testid={`league-row-${entry.rank}`}
      data-zone={zone}
      data-self={isSelf ? 'true' : 'false'}
    >
      <Typography variant="body2" fontWeight={800} sx={{ minWidth: 24, textAlign: 'center' }}>
        {entry.rank}
      </Typography>
      <RowIdentity entry={entry} displayName={displayName} isSelf={isSelf} />
      <ZoneArrowIcon zone={zone} />
      <Typography variant="body2" fontWeight={800} sx={{ whiteSpace: 'nowrap' }}>
        {t('league.pointsValue', { points: entry.points })}
      </Typography>
    </Box>
  );
}

export function LeagueLeaderboardList({
  members,
  division,
  currentPlayerId,
  showZones,
}: {
  readonly members: readonly LeagueMemberEntry[];
  readonly division: LeagueDivisionId;
  readonly currentPlayerId: string | null;
  readonly showZones: boolean;
}): ReactNode {
  return (
    <Box className={styles.listRoot} data-testid="league-leaderboard-list">
      {members.map((entry) => {
        const zone = showZones ? computeMemberZone(entry.rank, members.length, division) : 'safe';
        return (
          <LeaderboardRow
            key={entry.playerId}
            entry={entry}
            zone={zone}
            isSelf={entry.playerId === currentPlayerId}
          />
        );
      })}
    </Box>
  );
}
