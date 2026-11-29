import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export interface DefeatModalActionsProps {
  readonly onRetry: () => void;
  readonly onBackToMap: () => void;
  readonly retryTestId?: string;
  readonly backToMapTestId?: string;
  readonly isShopUnlocked?: boolean;
  readonly onOpenShop?: () => void;
}

function DefeatShopLink({ onOpenShop }: { readonly onOpenShop: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="text"
      size="small"
      onClick={onOpenShop}
      data-testid="defeat-modal-shop-link"
      sx={{
        borderRadius: '50px',
        height: '36px',
        mt: 0.5,
        color: 'primary.main',
        fontWeight: 600,
        fontSize: '0.8rem',
        textTransform: 'none',
      }}
    >
      {t('adventure.result.needBonus', 'Il te manque un bonus ?')}
    </Button>
  );
}

export function DefeatModalActions({
  onRetry,
  onBackToMap,
  retryTestId,
  backToMapTestId,
  isShopUnlocked,
  onOpenShop,
}: DefeatModalActionsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Button
        variant="contained"
        color="error"
        fullWidth
        onClick={onRetry}
        data-testid={retryTestId ?? 'result-retry-button'}
        sx={{ borderRadius: '50px', height: '48px', fontWeight: 800 }}
      >
        {t('adventure.result.retryButton', 'Réessayer')}
      </Button>
      <Button
        variant="text"
        fullWidth
        onClick={onBackToMap}
        data-testid={backToMapTestId ?? 'result-back-to-map-button'}
        sx={{
          borderRadius: '50px',
          height: '44px',
          mt: 0.5,
          color: 'text.secondary',
          fontWeight: 700,
        }}
      >
        {t('adventure.result.backToMapButton', 'Retour à la carte')}
      </Button>
      {isShopUnlocked && onOpenShop && <DefeatShopLink onOpenShop={onOpenShop} />}
    </Box>
  );
}
