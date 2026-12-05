import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import { useTranslation } from 'react-i18next';
import type { ArenaPlayerProfile } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import type { OnlineMode } from './OnlineModeTabs.js';
import styles from './ArenaStyles.module.scss';

export { ComingSoonSection } from './ArenaComingSoonSection.js';

const HERO_ROW_SX = {
  px: 1.75,
  py: 1.25,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.25,
} as const;
const AVATAR_SX = {
  width: 44,
  height: 44,
  border: '2.5px solid',
  borderColor: 'warning.light',
  bgcolor: 'common.white',
  boxShadow: '0 3px 0 var(--fas-arena-btn-gold-shadow)',
} as const;
const GOLD_CHIP_SX = {
  height: 32,
  fontWeight: 900,
  bgcolor: 'warning.light',
  color: 'var(--fas-arena-btn-gold-text)',
  border: '1.5px solid var(--fas-arena-btn-gold-shadow)',
  boxShadow: '0 2px 0 var(--fas-arena-btn-gold-shadow)',
  '& .MuiChip-icon': { color: 'var(--fas-arena-btn-gold-text)' },
} as const;
const XP_CHIP_SX = {
  height: 20,
  fontSize: '0.68rem',
  fontWeight: 800,
  color: 'common.white',
  bgcolor: 'var(--fas-arena-banner-badge-bg)',
  border: '1px solid var(--fas-arena-banner-badge-border)',
} as const;

function HeroIdentity({
  profile,
  mode,
}: {
  readonly profile: ArenaPlayerProfile;
  readonly mode: OnlineMode;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <Avatar src={getArenaAvatarDataUri(profile.avatarSeed)} alt={profile.pseudo} sx={AVATAR_SX} />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="subtitle1"
          component="h1"
          sx={{ fontWeight: 900, lineHeight: 1.15 }}
          noWrap
        >
          {mode === 'friendly' ? t('arena.friendlyTitle') : t('arena.title')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.92 }} noWrap>
            {profile.pseudo}
          </Typography>
          <Chip size="small" label={t('arena.xpBadge', { xp: profile.xp })} sx={XP_CHIP_SX} />
        </Box>
      </Box>
    </Box>
  );
}

export function HubHeroPassport({
  profile,
  mode = 'arena',
}: {
  readonly profile: ArenaPlayerProfile;
  readonly mode?: OnlineMode;
}): ReactNode {
  return (
    <Box className={styles.bannerHero} sx={HERO_ROW_SX}>
      <HeroIdentity profile={profile} mode={mode} />
      <Chip
        icon={<MonetizationOnOutlinedIcon />}
        label={profile.coins}
        data-testid="arena-profile-coins"
        sx={GOLD_CHIP_SX}
      />
    </Box>
  );
}

export function ModeSegmentedSwitch({
  tab,
  onChange,
}: {
  readonly tab: 'create' | 'join';
  readonly onChange: (t: 'create' | 'join') => void;
}): ReactNode {
  const { t } = useTranslation();
  const cls = (a: boolean) =>
    a ? `${styles.segmentedOption} ${styles.segmentedOptionActive}` : styles.segmentedOption;
  return (
    <Box role="tablist" className={styles.segmentedTrack}>
      <Box
        component="button"
        type="button"
        role="tab"
        aria-selected={tab === 'create'}
        data-testid="arena-tab-create"
        onClick={() => onChange('create')}
        className={cls(tab === 'create')}
      >
        <SportsEsportsOutlinedIcon fontSize="small" />
        {t('arena.tabsCreate')}
      </Box>
      <Box
        component="button"
        type="button"
        role="tab"
        aria-selected={tab === 'join'}
        data-testid="arena-tab-join"
        onClick={() => onChange('join')}
        className={cls(tab === 'join')}
      >
        <GroupAddOutlinedIcon fontSize="small" />
        {t('arena.tabsJoin')}
      </Box>
    </Box>
  );
}
