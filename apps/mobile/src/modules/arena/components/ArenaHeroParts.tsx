import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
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

const AVATAR_SX = {
  width: 44,
  height: 44,
  border: '2.5px solid',
  borderColor: 'warning.light',
  bgcolor: 'common.white',
  boxShadow: '0 3px 0 var(--fas-arena-btn-gold-shadow)',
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

function HeroAvatar({
  profile,
  cosmeticsOn,
  frameId,
}: {
  readonly profile: ArenaPlayerProfile;
  readonly cosmeticsOn: boolean;
  readonly frameId: string | null;
}): ReactNode {
  if (cosmeticsOn) {
    return (
      <CosmeticAvatarFrame
        avatarSeed={profile.avatarSeed}
        frameId={frameId}
        displayName={profile.pseudo}
        size={44}
      />
    );
  }
  return (
    <Avatar src={getArenaAvatarDataUri(profile.avatarSeed)} alt={profile.pseudo} sx={AVATAR_SX} />
  );
}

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

export function HeroIdentity({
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
      <HeroAvatar profile={profile} cosmeticsOn={cosmeticsOn} frameId={equipped.frame} />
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
