import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useTranslation } from 'react-i18next';
import { buildTargetDomainRestoreUrl } from '../services/domainMigrationBannerPolicy.js';

export function DomainMigrationHeader({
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
          {t('saveTransfer.domainMigrationBanner.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
          {t('saveTransfer.domainMigrationBanner.subtitle')}
        </Typography>
      </Box>
      <IconButton
        size="small"
        onClick={onDismiss}
        aria-label={t('saveTransfer.domainMigrationBanner.dismiss')}
        data-testid="domain-migration-dismiss"
        sx={{ minWidth: 44, minHeight: 44, mt: -0.5, mr: -0.5 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

const ACTION_BTN_SX = { borderRadius: '50px', minHeight: 44, fontWeight: 700, flex: 1 };

function OpenDomainButton({ code }: { readonly code: string }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      component="a"
      href={buildTargetDomainRestoreUrl(code)}
      target="_blank"
      rel="noopener noreferrer"
      variant="contained"
      color="primary"
      size="small"
      startIcon={<OpenInNewIcon />}
      data-testid="domain-migration-open-link"
      sx={ACTION_BTN_SX}
    >
      {t('saveTransfer.domainMigrationBanner.openNewDomainBtn')}
    </Button>
  );
}

function GenerateMigrationButton({
  loading,
  onGenerate,
}: {
  readonly loading: boolean;
  readonly onGenerate: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      size="small"
      disabled={loading}
      startIcon={<SwapHorizIcon />}
      onClick={onGenerate}
      data-testid="domain-migration-generate"
      sx={ACTION_BTN_SX}
    >
      {loading
        ? t('saveTransfer.settings.generating')
        : t('saveTransfer.domainMigrationBanner.generateBtn')}
    </Button>
  );
}

export function DomainMigrationActions({
  loading,
  code,
  onGenerate,
}: {
  readonly loading: boolean;
  readonly code: string | null;
  readonly onGenerate: () => void;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {code ? (
        <OpenDomainButton code={code} />
      ) : (
        <GenerateMigrationButton loading={loading} onGenerate={onGenerate} />
      )}
    </Box>
  );
}

export function DomainMigrationFeedback({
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
