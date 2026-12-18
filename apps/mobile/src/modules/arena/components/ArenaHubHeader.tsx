import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import {
  CosmeticAvatarFrame,
  EquippedTitleAndBadges,
  useCosmeticsStore,
} from '../../cosmetics/index.js';
import type { ArenaPlayerProfile } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import type { OnlineMode } from './OnlineModeTabs.js';
import styles from './ArenaStyles.module.scss';

export { ComingSoonSection } from './ArenaComingSoonSection.js';
export { ModeSegmentedSwitch } from './ArenaModeSegmentedSwitch.js';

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
const EDIT_BTN_SX = {
  color: 'common.white',
  minWidth: 44,
  minHeight: 44,
  ml: -0.75,
  mr: -0.5,
} as const;

function HeroPseudoRow({
  profile,
  onEditProfile,
}: {
  readonly profile: ArenaPlayerProfile;
  readonly onEditProfile?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25 }}>
      <Typography
        variant="caption"
        data-testid="arena-profile-pseudo"
        sx={{ fontWeight: 700, opacity: 0.92 }}
        noWrap
      >
        {profile.pseudo}
      </Typography>
      {onEditProfile && (
        <IconButton
          size="small"
          onClick={onEditProfile}
          aria-label={t('arena.editProfileAria')}
          data-testid="arena-edit-pseudo-btn"
          sx={EDIT_BTN_SX}
        >
          <EditOutlinedIcon sx={{ fontSize: 16 }} />
        </IconButton>
      )}
      <Chip size="small" label={t('arena.xpBadge', { xp: profile.xp })} sx={XP_CHIP_SX} />
    </Box>
  );
}

function HeroIdentity({
  profile,
  mode,
  onEditProfile,
}: {
  readonly profile: ArenaPlayerProfile;
  readonly mode: OnlineMode;
  readonly onEditProfile?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const cosmeticsOn = isFeatureEnabled('cosmetics');
  const equipped = useCosmeticsStore((s) => s.data.equipped);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      {cosmeticsOn ? (
        <CosmeticAvatarFrame
          avatarSeed={profile.avatarSeed}
          frameId={equipped.frame}
          displayName={profile.pseudo}
          size={44}
        />
      ) : (
        <Avatar
          src={getArenaAvatarDataUri(profile.avatarSeed)}
          alt={profile.pseudo}
          sx={AVATAR_SX}
        />
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="subtitle1"
          component="h1"
          sx={{ fontWeight: 900, lineHeight: 1.15 }}
          noWrap
        >
          {mode === 'friendly' ? t('arena.friendlyTitle') : t('arena.title')}
        </Typography>
        <HeroPseudoRow profile={profile} onEditProfile={onEditProfile} />
        {cosmeticsOn && <EquippedTitleAndBadges equipped={equipped} inverted />}
      </Box>
    </Box>
  );
}

export function HubHeroPassport({
  profile,
  mode = 'arena',
  onEditProfile,
}: {
  readonly profile: ArenaPlayerProfile;
  readonly mode?: OnlineMode;
  readonly onEditProfile?: () => void;
}): ReactNode {
  return (
    <Box className={styles.bannerHero} sx={HERO_ROW_SX}>
      <HeroIdentity profile={profile} mode={mode} onEditProfile={onEditProfile} />
      <Chip
        icon={<MonetizationOnOutlinedIcon />}
        label={profile.coins}
        data-testid="arena-profile-coins"
        sx={GOLD_CHIP_SX}
      />
    </Box>
  );
}
