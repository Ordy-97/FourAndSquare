import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';
import { MAX_ARENA_PSEUDO_LENGTH, validateArenaPseudo } from '../hooks/useArenaProfileOps.js';
import type { ArenaPlayerProfile } from '../model/index.js';
import { AvatarPickerRow } from './ArenaProfileForm.js';

export interface ArenaEditProfileDialogProps {
  readonly open: boolean;
  readonly profile: ArenaPlayerProfile;
  readonly isOnline: boolean;
  readonly onClose: () => void;
  readonly onSave: (pseudo: string, avatarSeed: string) => Promise<void>;
}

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

function useEditProfileState(open: boolean, profile: ArenaPlayerProfile) {
  const [pseudo, setPseudo] = useState(profile.pseudo);
  const [avatarSeed, setAvatarSeed] = useState(profile.avatarSeed);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPseudo(profile.pseudo);
    setAvatarSeed(profile.avatarSeed);
    setErrorCode(null);
    setSaving(false);
  }, [open, profile.pseudo, profile.avatarSeed]);

  return {
    pseudo,
    setPseudo,
    avatarSeed,
    setAvatarSeed,
    errorCode,
    setErrorCode,
    saving,
    setSaving,
  };
}

function EditProfileFormBody({
  state,
  isOnline,
  onClose,
  onSubmit,
  saveDisabled,
}: {
  readonly state: ReturnType<typeof useEditProfileState>;
  readonly isOnline: boolean;
  readonly onClose: () => void;
  readonly onSubmit: (e: FormEvent) => void;
  readonly saveDisabled: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle sx={{ fontWeight: 800 }}>{t('arena.editProfileTitle')}</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, pt: 1 }}>
        <EditProfileAlerts isOnline={isOnline} errorCode={state.errorCode} />
        <TextField
          label={t('arena.pseudoLabel')}
          placeholder={t('arena.pseudoPlaceholder')}
          value={state.pseudo}
          onChange={(e) => state.setPseudo(e.target.value)}
          inputProps={PSEUDO_INPUT_PROPS}
          size="small"
          fullWidth
          autoFocus
        />
        <AvatarPickerRow avatarSeed={state.avatarSeed} onAvatar={state.setAvatarSeed} />
      </DialogContent>
      <EditProfileActions saving={state.saving} saveDisabled={saveDisabled} onClose={onClose} />
    </Box>
  );
}

async function submitProfileEdit(
  s: ReturnType<typeof useEditProfileState>,
  onSave: ArenaEditProfileDialogProps['onSave'],
  onClose: () => void,
): Promise<void> {
  const valid = validateArenaPseudo(s.pseudo);
  if (!valid) return s.setErrorCode('INVALID_PSEUDO');
  s.setErrorCode(null);
  s.setSaving(true);
  try {
    await onSave(valid, s.avatarSeed);
    onClose();
  } catch (err) {
    s.setErrorCode(err instanceof Error ? err.message : 'GENERIC');
  } finally {
    s.setSaving(false);
  }
}

export function ArenaEditProfileDialog({
  open,
  profile,
  isOnline,
  onClose,
  onSave,
}: ArenaEditProfileDialogProps): ReactNode {
  const s = useEditProfileState(open, profile);
  const unchanged = s.pseudo.trim() === profile.pseudo && s.avatarSeed === profile.avatarSeed;
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitProfileEdit(s, onSave, onClose);
  };
  return (
    <Dialog
      open={open}
      onClose={s.saving ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      data-testid="arena-edit-profile-dialog"
    >
      <EditProfileFormBody
        state={s}
        isOnline={isOnline}
        onClose={onClose}
        onSubmit={onSubmit}
        saveDisabled={s.saving || !isOnline || unchanged}
      />
    </Dialog>
  );
}
