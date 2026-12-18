import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../data/catalogLoader.js';
import type { CosmeticsData } from '../model/schema.js';
import { CosmeticAvatarFrame } from './CosmeticAvatarFrame.js';
import { ProfileLoadoutTray } from './ProfileLoadoutTray.js';
import styles from './ProfileCard.module.scss';

const TITLE_RIBBON_SX = {
  mt: 0.5,
  height: 24,
  fontWeight: 900,
  bgcolor: 'warning.light',
  color: 'var(--fas-arena-btn-gold-text)',
  border: '1.5px solid var(--fas-arena-btn-gold-shadow)',
  boxShadow: '0 2px 0 var(--fas-arena-btn-gold-shadow)',
} as const;

function ProfileStatCell(p: {
  readonly label: string;
  readonly value: ReactNode;
  readonly testId?: string;
}): ReactNode {
  return (
    <Box className={styles.statCell} data-testid={p.testId}>
      <Typography variant="subtitle2" fontWeight={900} sx={{ lineHeight: 1.15 }}>
        {p.value}
      </Typography>
      <Typography variant="caption" sx={{ opacity: 0.85, fontSize: '0.66rem', display: 'block' }}>
        {p.label}
      </Typography>
    </Box>
  );
}

function ProfileIdentityRow(p: {
  readonly data: CosmeticsData;
  readonly displayName: string;
  readonly avatarSeed: string;
}): ReactNode {
  const { t } = useTranslation();
  const titleItem = p.data.equipped.title ? findCatalogItem(p.data.equipped.title) : undefined;
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <CosmeticAvatarFrame
        avatarSeed={p.avatarSeed}
        frameId={p.data.equipped.frame}
        displayName={p.displayName}
        size={62}
      />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="h6" fontWeight={900} noWrap sx={{ lineHeight: 1.15 }}>
          {p.displayName}
        </Typography>
        {titleItem && (
          <Chip
            size="small"
            label={t(titleItem.nameKey)}
            sx={TITLE_RIBBON_SX}
            data-testid="profile-equipped-title"
          />
        )}
      </Box>
    </Stack>
  );
}

function ProfileHeroBanner(p: {
  readonly data: CosmeticsData;
  readonly displayName: string;
  readonly avatarSeed: string;
  readonly xp: number;
  readonly totalStars: number;
  readonly ownedCount: number;
  readonly totalCount: number;
}): ReactNode {
  const { t } = useTranslation();
  const starsValue = (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.35 }}>
      <StarRoundedIcon sx={{ fontSize: 15, color: 'warning.light' }} />
      <span>{p.totalStars}</span>
    </Box>
  );
  return (
    <Box className={styles.heroBanner} data-testid="profile-identity-card">
      <ProfileIdentityRow data={p.data} displayName={p.displayName} avatarSeed={p.avatarSeed} />
      <Box className={styles.statGrid}>
        <ProfileStatCell label={t('cosmetics.stats.xp')} value={p.xp} />
        <ProfileStatCell label={t('cosmetics.stats.stars')} value={starsValue} />
        <ProfileStatCell
          label={t('cosmetics.stats.rewards')}
          value={`${p.ownedCount} / ${p.totalCount}`}
          testId="profile-rewards-count"
        />
      </Box>
    </Box>
  );
}

export function ProfileHeaderCard(p: {
  readonly data: CosmeticsData;
  readonly displayName: string;
  readonly avatarSeed: string;
  readonly xp: number;
  readonly totalStars: number;
  readonly ownedCount: number;
  readonly totalCount: number;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} alignItems="center">
        <IconButton onClick={p.onBack} aria-label={t('league.backAria')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={800}>
          {t('cosmetics.profileTitle')}
        </Typography>
      </Stack>
      <ProfileHeroBanner
        data={p.data}
        displayName={p.displayName}
        avatarSeed={p.avatarSeed}
        xp={p.xp}
        totalStars={p.totalStars}
        ownedCount={p.ownedCount}
        totalCount={p.totalCount}
      />
      <ProfileLoadoutTray equipped={p.data.equipped} />
    </Stack>
  );
}
