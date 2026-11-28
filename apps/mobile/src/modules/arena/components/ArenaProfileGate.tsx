import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { ARENA_AVATAR_SEEDS } from '../services/avatarService.js';
import { ProfileForm, ProfileGateHero } from './ArenaProfileForm.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaProfileGateProps {
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly onSubmit: (pseudo: string, avatarSeed: string) => Promise<void>;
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
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pseudo.trim();
    if (trimmed.length < 2 || trimmed.length > 20) return setLocalError('INVALID_PSEUDO');
    setLocalError(null);
    void onSubmit(trimmed, avatarSeed);
  };
  const err = localError ?? errorCode;
  return (
    <Box
      data-testid="arena-profile-gate"
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}
    >
      <ProfileGateHero />
      <Box
        className={styles.gameCard}
        sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}
      >
        {!isOnline && <Alert severity="warning">{t('arena.offlineBanner')}</Alert>}
        {err && (
          <Alert severity="error">
            {t(`arena.errors.${err}`, { defaultValue: t('arena.errors.GENERIC') })}
          </Alert>
        )}
        <ProfileForm
          pseudo={pseudo}
          avatarSeed={avatarSeed}
          disabled={busy || !isOnline}
          onPseudo={setPseudo}
          onAvatar={setAvatarSeed}
          onSubmit={handleSubmit}
        />
      </Box>
    </Box>
  );
}
