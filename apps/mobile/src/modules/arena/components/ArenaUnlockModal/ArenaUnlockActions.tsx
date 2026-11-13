import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export interface ArenaUnlockActionsProps {
  readonly onDiscover: () => void;
  readonly onLater: () => void;
  readonly discoverTestId?: string;
  readonly laterTestId?: string;
}

export function ArenaUnlockActions({
  onDiscover,
  onLater,
  discoverTestId,
  laterTestId,
}: ArenaUnlockActionsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={onDiscover}
        data-testid={discoverTestId ?? 'arena-unlock-confirm-button'}
        sx={{ borderRadius: '50px', height: '48px', fontWeight: 800, mt: 2 }}
      >
        {t('adventure.arenaUnlock.discoverButton', "Découvrir l'Arène")}
      </Button>
      <Button
        variant="text"
        fullWidth
        onClick={onLater}
        data-testid={laterTestId ?? 'arena-unlock-later-button'}
        sx={{
          borderRadius: '50px',
          height: '40px',
          mt: 0.5,
          color: 'text.secondary',
          fontWeight: 700,
        }}
      >
        {t('adventure.arenaUnlock.laterButton', 'Plus tard')}
      </Button>
    </>
  );
}
