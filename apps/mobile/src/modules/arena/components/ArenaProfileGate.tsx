import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { ARENA_WELCOME_CHEST_COINS } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { ARENA_AVATAR_SEEDS, getArenaAvatarDataUri } from '../services/avatarService.js';

export interface ArenaProfileGateProps {
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly onSubmit: (pseudo: string, avatarSeed: string) => Promise<void>;
}

function AvatarOption({
  seed,
  active,
  onSelect,
}: {
  readonly seed: string;
  readonly active: boolean;
  readonly onSelect: (s: string) => void;
}): ReactNode {
  return (
    <Box
      component="button"
      type="button"
      onClick={() => onSelect(seed)}
      data-testid={`arena-avatar-${seed}`}
      aria-label={seed}
      aria-pressed={active}
      sx={{
        p: 0.5,
        borderRadius: '50%',
        border: '2px solid',
        borderColor: active ? 'primary.main' : 'divider',
        bgcolor: active ? 'action.selected' : 'background.paper',
        cursor: 'pointer',
        minWidth: 48,
        minHeight: 48,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Avatar src={getArenaAvatarDataUri(seed)} alt={seed} sx={{ width: 40, height: 40 }} />
    </Box>
  );
}

function ProfileGateHeader(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <ShieldOutlinedIcon color="primary" sx={{ fontSize: 36 }} />
      <Typography variant="h6" component="h1" sx={{ fontWeight: 800 }}>
        {t('arena.profileGateTitle')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('arena.profileGateSubtitle')}
      </Typography>
      <Chip
        icon={<CardGiftcardOutlinedIcon />}
        label={t('arena.welcomeChestBadge', { coins: ARENA_WELCOME_CHEST_COINS })}
        color="warning"
        variant="outlined"
        data-testid="arena-welcome-chest-badge"
        sx={{ fontWeight: 700 }}
      />
    </Box>
  );
}

export function ArenaProfileGate({
  busy,
  isOnline,
  errorCode,
  onSubmit,
}: ArenaProfileGateProps): ReactNode {
  const { t } = useTranslation();
  const [pseudo, setPseudo] = useState('');
  const [avatarSeed, setAvatarSeed] = useState<string>(ARENA_AVATAR_SEEDS[0]);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pseudo.trim();
    if (trimmed.length < 2 || trimmed.length > 20) return setLocalError('INVALID_PSEUDO');
    setLocalError(null);
    await onSubmit(trimmed, avatarSeed);
  };

  const shownError = localError ?? errorCode;
  return (
    <Paper
      variant="outlined"
      data-testid="arena-profile-gate"
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: 2 }}
    >
      <ProfileGateHeader />
      {!isOnline && <Alert severity="warning">{t('arena.offlineBanner')}</Alert>}
      {shownError && (
        <Alert severity="error">
          {t(`arena.errors.${shownError}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
      <Box
        component="form"
        onSubmit={(e) => void handleSubmit(e)}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <TextField
          label={t('arena.pseudoLabel')}
          placeholder={t('arena.pseudoPlaceholder')}
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
          inputProps={{ maxLength: 20, 'data-testid': 'arena-pseudo-input' }}
          size="small"
          fullWidth
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
          {ARENA_AVATAR_SEEDS.map((s) => (
            <AvatarOption key={s} seed={s} active={s === avatarSeed} onSelect={setAvatarSeed} />
          ))}
        </Box>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={busy || !isOnline}
          data-testid="arena-register-btn"
          sx={{ minHeight: 48 }}
        >
          {t('arena.createProfileButton', { coins: ARENA_WELCOME_CHEST_COINS })}
        </Button>
      </Box>
    </Paper>
  );
}
