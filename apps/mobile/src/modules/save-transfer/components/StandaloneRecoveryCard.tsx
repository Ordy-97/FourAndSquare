import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import RestoreIcon from '@mui/icons-material/Restore';
import { useTranslation } from 'react-i18next';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { checkIsStandalone } from '../../../shared/pwa/index.js';
import { toEconomyData, useEconomy } from '../../economy/index.js';
import { isFreshLocalSave } from '../model/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';

export interface StandaloneRecoveryCardProps {
  readonly boughtChapters?: readonly string[];
  readonly forceStandalone?: boolean;
}

function RecoveryCardHeader({ onDismiss }: { readonly onDismiss: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}
    >
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('saveTransfer.recoveryCard.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
          {t('saveTransfer.recoveryCard.subtitle')}
        </Typography>
      </Box>
      <IconButton
        size="small"
        onClick={onDismiss}
        aria-label={t('saveTransfer.recoveryCard.dismiss')}
        data-testid="standalone-recovery-dismiss"
        sx={{ minWidth: 44, minHeight: 44, mt: -0.5, mr: -0.5 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

function RecoveryCardView({
  onOpen,
  onDismiss,
}: {
  readonly onOpen: () => void;
  readonly onDismiss: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ pl: 1.5, pr: { xs: 8.5, sm: 2 }, pt: 0.75, maxWidth: 460, mx: 'auto' }}>
      <Card variant="outlined" sx={{ borderRadius: 2.5 }} data-testid="standalone-recovery-card">
        <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
          <RecoveryCardHeader onDismiss={onDismiss} />
          <Button
            variant="outlined"
            color="primary"
            fullWidth
            size="small"
            startIcon={<RestoreIcon />}
            onClick={onOpen}
            data-testid="standalone-recovery-open-btn"
            sx={{ mt: 0.75, borderRadius: '50px', minHeight: 44, py: 0.5, fontWeight: 700 }}
          >
            {t('saveTransfer.recoveryCard.action')}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}

export function StandaloneRecoveryCard({
  boughtChapters = [],
  forceStandalone,
}: StandaloneRecoveryCardProps): ReactNode {
  const economy = useEconomy();
  const planBDismissed = useSaveTransferStore((s) => s.planBDismissed);
  const dismissPlanB = useSaveTransferStore((s) => s.dismissPlanB);
  const setRedeemSheetOpen = useSaveTransferStore((s) => s.setRedeemSheetOpen);
  const isStandalone = forceStandalone ?? (checkIsStandalone() || isNativePlatform());

  if (!isStandalone || planBDismissed || !economy.isLoaded) return null;
  if (!isFreshLocalSave(toEconomyData(economy), boughtChapters)) return null;

  return <RecoveryCardView onOpen={() => setRedeemSheetOpen(true)} onDismiss={dismissPlanB} />;
}
