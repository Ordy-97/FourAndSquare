import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ARENA_AVATAR_SEEDS } from '../services/avatarService.js';
import { ProfileForm, ProfileGateHero } from './ArenaProfileForm.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaProfileGateProps {
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly minimal?: boolean;
  readonly onSubmit: (pseudo: string, avatarSeed: string) => Promise<void>;
}

function MinimalProfileGateHero(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      className={styles.bannerHero}
      sx={{ p: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 0.75 }}
    >
      <Typography variant="h6" component="h1" sx={{ fontWeight: 900 }}>
        {t('arena.minimalGateTitle')}
      </Typography>
      <Typography variant="body2" sx={{ color: 'var(--fas-arena-banner-subtext)' }}>
        {t('arena.minimalGateSubtitle')}
      </Typography>
    </Box>
  );
}

function ProfileAlerts({
  isOnline,
  errorCode,
}: {
  readonly isOnline: boolean;
  readonly errorCode: string | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {!isOnline && <Alert severity="warning">{t('arena.offlineBanner')}</Alert>}
      {errorCode && (
        <Alert severity="error">
          {t(`arena.errors.${errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
    </>
  );
}

const GATE_WRAPPER_SX = { display: 'flex', flexDirection: 'column', gap: 1.75 } as const;
const GATE_CARD_SX = { p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 } as const;

export function ArenaProfileGate({
  busy,
  isOnline,
  errorCode,
  minimal = false,
  onSubmit,
}: ArenaProfileGateProps): ReactNode {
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
  return (
    <Box
      data-testid="arena-profile-gate"
      data-minimal={minimal ? 'true' : undefined}
      sx={GATE_WRAPPER_SX}
    >
      {minimal ? <MinimalProfileGateHero /> : <ProfileGateHero />}
      <Box className={styles.gameCard} sx={GATE_CARD_SX}>
        <ProfileAlerts isOnline={isOnline} errorCode={localError ?? errorCode} />
        <ProfileForm
          pseudo={pseudo}
          avatarSeed={avatarSeed}
          disabled={busy || !isOnline}
          minimal={minimal}
          onPseudo={setPseudo}
          onAvatar={setAvatarSeed}
          onSubmit={handleSubmit}
        />
      </Box>
    </Box>
  );
}
