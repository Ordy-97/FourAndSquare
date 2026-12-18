import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import type { ArenaPlayerProfile } from '../model/index.js';
import { HeroIdentity } from './ArenaHeroParts.js';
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
const GOLD_CHIP_SX = {
  height: 32,
  fontWeight: 900,
  bgcolor: 'warning.light',
  color: 'var(--fas-arena-btn-gold-text)',
  border: '1.5px solid var(--fas-arena-btn-gold-shadow)',
  boxShadow: '0 2px 0 var(--fas-arena-btn-gold-shadow)',
  '& .MuiChip-icon': { color: 'var(--fas-arena-btn-gold-text)' },
} as const;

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
