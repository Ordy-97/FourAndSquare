import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Dialog from '@mui/material/Dialog';
import { validateArenaPseudo } from '../hooks/useArenaProfileOps.js';
import type { ArenaPlayerProfile } from '../model/index.js';
import { EditProfileFormBody } from './ArenaEditProfileParts.js';

export interface ArenaEditProfileDialogProps {
  readonly open: boolean;
  readonly profile: ArenaPlayerProfile;
  readonly isOnline: boolean;
  readonly onClose: () => void;
  readonly onSave: (pseudo: string, avatarSeed: string) => Promise<void>;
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
        pseudo={s.pseudo}
        avatarSeed={s.avatarSeed}
        errorCode={s.errorCode}
        saving={s.saving}
        isOnline={isOnline}
        saveDisabled={s.saving || !isOnline || unchanged}
        onPseudoChange={s.setPseudo}
        onAvatarChange={s.setAvatarSeed}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Dialog>
  );
}
