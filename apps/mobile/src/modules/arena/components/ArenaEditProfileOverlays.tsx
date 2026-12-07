import type { ReactNode } from 'react';
import Snackbar from '@mui/material/Snackbar';
import { useTranslation } from 'react-i18next';
import type { ArenaPlayerProfile } from '../model/index.js';
import { ArenaEditProfileDialog } from './ArenaEditProfileDialog.js';

export interface ArenaEditProfileOverlaysProps {
  readonly profile: ArenaPlayerProfile;
  readonly isOnline: boolean;
  readonly isEditOpen: boolean;
  readonly showToast: boolean;
  readonly onCloseEdit: () => void;
  readonly onCloseToast: () => void;
  readonly onSaved: () => void;
  readonly onUpdateProfile?: (pseudo: string, avatarSeed: string) => Promise<void>;
}

export function ArenaEditProfileOverlays({
  profile,
  isOnline,
  isEditOpen,
  showToast,
  onCloseEdit,
  onCloseToast,
  onSaved,
  onUpdateProfile,
}: ArenaEditProfileOverlaysProps): ReactNode {
  const { t } = useTranslation();
  const handleSave = async (pseudo: string, avatarSeed: string) => {
    await onUpdateProfile?.(pseudo, avatarSeed);
    onSaved();
  };
  return (
    <>
      <ArenaEditProfileDialog
        open={isEditOpen}
        profile={profile}
        isOnline={isOnline}
        onClose={onCloseEdit}
        onSave={handleSave}
      />
      <Snackbar
        open={showToast}
        autoHideDuration={2500}
        onClose={onCloseToast}
        message={t('arena.profileUpdatedToast')}
        data-testid="arena-profile-updated-snackbar"
      />
    </>
  );
}
