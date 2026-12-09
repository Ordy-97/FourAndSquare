import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ShopIcon from '@mui/icons-material/Shop';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useTranslation } from 'react-i18next';
import { PLAY_STORE_URL } from '../../../shared/config/index.js';

export function PlayStoreBannerHeader({
  onDismiss,
}: {
  readonly onDismiss: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}
    >
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('saveTransfer.playStoreBanner.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
          {t('saveTransfer.playStoreBanner.subtitle')}
        </Typography>
      </Box>
      <IconButton
        size="small"
        onClick={onDismiss}
        aria-label={t('saveTransfer.playStoreBanner.dismiss')}
        data-testid="play-store-banner-dismiss"
        sx={{ minWidth: 44, minHeight: 44, mt: -0.5, mr: -0.5 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

export function PlayStoreBannerButtons({
  loading,
  onGenerate,
}: {
  readonly loading: boolean;
  readonly onGenerate: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      <Button
        variant="outlined"
        color="primary"
        size="small"
        disabled={loading}
        startIcon={<SwapHorizIcon />}
        onClick={onGenerate}
        data-testid="play-store-banner-generate"
        sx={{ borderRadius: '50px', minHeight: 44, fontWeight: 700, flex: 1 }}
      >
        {loading
          ? t('saveTransfer.settings.generating')
          : t('saveTransfer.playStoreBanner.generateBtn')}
      </Button>
      <Button
        variant="contained"
        color="primary"
        size="small"
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        startIcon={<ShopIcon />}
        sx={{ borderRadius: '50px', minHeight: 44, fontWeight: 700 }}
      >
        {t('saveTransfer.playStoreBanner.openStoreBtn')}
      </Button>
    </Box>
  );
}

export function PlayStoreBannerFeedback({
  code,
  copied,
  errorKey,
  onCopy,
}: {
  readonly code: string | null;
  readonly copied: boolean;
  readonly errorKey: string | null;
  readonly onCopy: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {code && (
        <Alert
          severity="success"
          action={
            <Button size="small" startIcon={<ContentCopyIcon />} onClick={onCopy}>
              {copied ? t('saveTransfer.installCode.copied') : t('saveTransfer.installCode.copy')}
            </Button>
          }
        >
          {t('saveTransfer.settings.codeReady', { code })}
        </Alert>
      )}
      {errorKey && <Alert severity="warning">{t(errorKey)}</Alert>}
    </>
  );
}
