import type { FormEvent, ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';
import { MAX_ARENA_PSEUDO_LENGTH } from '../hooks/useArenaProfileOps.js';
import { AvatarPickerRow } from './ArenaProfileForm.js';

const PSEUDO_INPUT_PROPS = {
  maxLength: MAX_ARENA_PSEUDO_LENGTH,
  'data-testid': 'arena-edit-pseudo-input',
} as const;

function EditProfileAlerts({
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
        <Alert severity="error" data-testid="arena-edit-profile-error">
          {t(`arena.errors.${errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
    </>
  );
}

function EditProfileActions({
  saving,
  saveDisabled,
  onClose,
}: {
  readonly saving: boolean;
  readonly saveDisabled: boolean;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button
        onClick={onClose}
        disabled={saving}
        data-testid="arena-edit-profile-cancel"
        sx={{ minHeight: 44 }}
      >
        {t('arena.cancelProfileButton')}
      </Button>
      <Button
        type="submit"
        variant="contained"
        disabled={saveDisabled}
        data-testid="arena-save-pseudo-btn"
        sx={{ minHeight: 44 }}
      >
        {t('arena.saveProfileButton')}
      </Button>
    </DialogActions>
  );
}

export interface EditProfileFormBodyProps {
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly errorCode: string | null;
  readonly saving: boolean;
  readonly isOnline: boolean;
  readonly saveDisabled: boolean;
  readonly onPseudoChange: (v: string) => void;
  readonly onAvatarChange: (v: string) => void;
  readonly onClose: () => void;
  readonly onSubmit: (e: FormEvent) => void;
}

export function EditProfileFormBody(p: EditProfileFormBodyProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box component="form" onSubmit={p.onSubmit}>
      <DialogTitle sx={{ fontWeight: 800 }}>{t('arena.editProfileTitle')}</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, pt: 1 }}>
        <EditProfileAlerts isOnline={p.isOnline} errorCode={p.errorCode} />
        <TextField
          label={t('arena.pseudoLabel')}
          placeholder={t('arena.pseudoPlaceholder')}
          value={p.pseudo}
          onChange={(e) => p.onPseudoChange(e.target.value)}
          inputProps={PSEUDO_INPUT_PROPS}
          size="small"
          fullWidth
          autoFocus
        />
        <AvatarPickerRow avatarSeed={p.avatarSeed} onAvatar={p.onAvatarChange} />
      </DialogContent>
      <EditProfileActions saving={p.saving} saveDisabled={p.saveDisabled} onClose={p.onClose} />
    </Box>
  );
}
