import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { ARENA_WELCOME_CHEST_COINS } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { ARENA_AVATAR_SEEDS, getArenaAvatarDataUri } from '../services/avatarService.js';
import { tactileCtaSx } from './arenaButtonSx.js';
import styles from './ArenaStyles.module.scss';

const CHEST_CHIP_SX = {
  fontWeight: 900,
  bgcolor: 'warning.light',
  color: 'var(--fas-arena-btn-gold-text)',
  '& .MuiChip-icon': { color: 'var(--fas-arena-btn-gold-text)' },
} as const;
const PSEUDO_INPUT_PROPS = { maxLength: 20, 'data-testid': 'arena-pseudo-input' } as const;
const REGISTER_BTN_SX = tactileCtaSx('gold');

function AvatarOption({
  seed,
  active,
  onSelect,
}: {
  readonly seed: string;
  readonly active: boolean;
  readonly onSelect: (s: string) => void;
}): ReactNode {
  const sx = {
    p: 0.5,
    borderRadius: '50%',
    border: '2px solid',
    borderColor: active ? 'primary.main' : 'divider',
    bgcolor: active ? 'var(--fas-arena-tile-active-bg)' : 'background.paper',
    boxShadow: active ? 'var(--fas-arena-tile-active-shadow)' : 'var(--fas-arena-tile-shadow)',
    cursor: 'pointer',
    minWidth: 50,
    minHeight: 50,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as const;
  return (
    <Box
      component="button"
      type="button"
      onClick={() => onSelect(seed)}
      data-testid={`arena-avatar-${seed}`}
      aria-label={seed}
      aria-pressed={active}
      sx={sx}
    >
      <Avatar src={getArenaAvatarDataUri(seed)} alt={seed} sx={{ width: 42, height: 42 }} />
    </Box>
  );
}

export function ProfileGateHero(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      className={styles.bannerHero}
      sx={{
        p: 2.25,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <ShieldOutlinedIcon sx={{ fontSize: 34, color: 'warning.light' }} />
      <Typography variant="h6" component="h1" sx={{ fontWeight: 900 }}>
        {t('arena.profileGateTitle')}
      </Typography>
      <Typography variant="body2" sx={{ color: 'var(--fas-arena-banner-subtext)' }}>
        {t('arena.profileGateSubtitle')}
      </Typography>
      <Chip
        icon={<CardGiftcardOutlinedIcon />}
        label={t('arena.welcomeChestBadge', { coins: ARENA_WELCOME_CHEST_COINS })}
        data-testid="arena-welcome-chest-badge"
        sx={CHEST_CHIP_SX}
      />
    </Box>
  );
}

export interface ProfileFormProps {
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly disabled: boolean;
  readonly minimal?: boolean;
  readonly onPseudo: (v: string) => void;
  readonly onAvatar: (v: string) => void;
  readonly onSubmit: (e: React.FormEvent) => void;
}

export function ProfileForm(p: ProfileFormProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      component="form"
      onSubmit={p.onSubmit}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <TextField
        label={t('arena.pseudoLabel')}
        placeholder={t('arena.pseudoPlaceholder')}
        value={p.pseudo}
        onChange={(e) => p.onPseudo(e.target.value)}
        inputProps={PSEUDO_INPUT_PROPS}
        size="small"
        fullWidth
      />
      {!p.minimal && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
          {ARENA_AVATAR_SEEDS.map((s) => (
            <AvatarOption key={s} seed={s} active={s === p.avatarSeed} onSelect={p.onAvatar} />
          ))}
        </Box>
      )}
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={p.disabled}
        data-testid="arena-register-btn"
        sx={p.minimal ? tactileCtaSx('primary') : REGISTER_BTN_SX}
      >
        {p.minimal
          ? t('arena.minimalGateSubmit')
          : t('arena.createProfileButton', { coins: ARENA_WELCOME_CHEST_COINS })}
      </Button>
    </Box>
  );
}
