import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../data/catalogLoader.js';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import type { CosmeticsData } from '../model/schema.js';
import { ProfileAvatarWithFrame } from './ProfileAvatarWithFrame.js';

function EquippedBadgesStrip({ badgeIds }: { readonly badgeIds: readonly string[] }): ReactNode {
  const { t } = useTranslation();
  if (badgeIds.length === 0) return null;
  return (
    <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
      {badgeIds.map((id) => {
        const item = findCatalogItem(id);
        if (!item) return null;
        return (
          <Chip
            key={id}
            size="small"
            variant="outlined"
            avatar={<Avatar src={getCosmeticArtUrl(item.asset)} alt={t(item.nameKey)} />}
            label={t(item.nameKey)}
            sx={{ fontWeight: 700 }}
          />
        );
      })}
    </Stack>
  );
}

function ProfileStatsChips(p: {
  readonly xp: number;
  readonly totalStars: number;
  readonly ownedCount: number;
  readonly totalCount: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} mt={0.75} flexWrap="wrap">
      <Chip size="small" variant="outlined" label={`${p.xp} ${t('common.xp')}`} />
      <Chip size="small" variant="outlined" icon={<StarRoundedIcon />} label={`${p.totalStars}`} />
      <Chip
        size="small"
        variant="outlined"
        icon={<WorkspacePremiumOutlinedIcon />}
        label={t('cosmetics.unlockedCounter', { owned: p.ownedCount, total: p.totalCount })}
        data-testid="profile-rewards-count"
      />
    </Stack>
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
  const titleItem = p.data.equipped.title ? findCatalogItem(p.data.equipped.title) : undefined;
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
      <Paper sx={{ p: 2, borderRadius: '16px' }} data-testid="profile-identity-card">
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <ProfileAvatarWithFrame
              avatarSeed={p.avatarSeed}
              frameId={p.data.equipped.frame}
              displayName={p.displayName}
            />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="subtitle1" fontWeight={800} noWrap>
                {p.displayName}
              </Typography>
              {titleItem && (
                <Chip
                  size="small"
                  color="primary"
                  label={t(titleItem.nameKey)}
                  sx={{ mt: 0.25, fontWeight: 700 }}
                  data-testid="profile-equipped-title"
                />
              )}
              <ProfileStatsChips
                xp={p.xp}
                totalStars={p.totalStars}
                ownedCount={p.ownedCount}
                totalCount={p.totalCount}
              />
            </Box>
          </Stack>
          <EquippedBadgesStrip badgeIds={p.data.equipped.badges} />
        </Stack>
      </Paper>
    </Stack>
  );
}
