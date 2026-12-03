import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import { useTranslation } from 'react-i18next';
import { generateSaveTransferCode } from '../hooks/useSaveTransferActions.js';
import { resolveGenerateErrorKey } from '../model/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';

function CodeResultBanner({ code }: { readonly code: string }): ReactNode {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Alert severity="success" sx={{ py: 0.5, px: 1.25 }} data-testid="settings-transfer-code-alert">
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 0.75,
        }}
      >
        <Typography
          variant="body2"
          sx={{ fontWeight: 700 }}
          data-testid="settings-transfer-code-value"
        >
          {t('saveTransfer.settings.codeReady', { code })}
        </Typography>
        <Button
          color="inherit"
          variant="outlined"
          size="small"
          startIcon={copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
          onClick={handleCopy}
          sx={{ whiteSpace: 'nowrap', minHeight: 34, py: 0.25, px: 1 }}
        >
          {copied ? t('saveTransfer.settings.copied') : t('saveTransfer.settings.copyCode')}
        </Button>
      </Box>
    </Alert>
  );
}

const TRANSFER_BTN_SX = { minHeight: 44, py: 0.5, px: 1.25, fontSize: '0.8rem' } as const;

function SaveTransferButtons({
  isGenerating,
  onGenerate,
  onOpenRedeem,
}: {
  readonly isGenerating: boolean;
  readonly onGenerate: () => void;
  readonly onOpenRedeem: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
      <Button
        variant="outlined"
        color="primary"
        size="small"
        disabled={isGenerating}
        startIcon={<CloudUploadOutlinedIcon />}
        onClick={onGenerate}
        data-testid="settings-transfer-generate-btn"
        sx={TRANSFER_BTN_SX}
      >
        {isGenerating
          ? t('saveTransfer.settings.generating')
          : t('saveTransfer.settings.generateBtn')}
      </Button>
      <Button
        variant="text"
        color="primary"
        size="small"
        startIcon={<KeyOutlinedIcon />}
        onClick={onOpenRedeem}
        data-testid="settings-transfer-redeem-btn"
        sx={TRANSFER_BTN_SX}
      >
        {t('saveTransfer.settings.redeemBtn')}
      </Button>
    </Box>
  );
}

const CARD_STACK_SX = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0.75,
  p: 1.25,
  '&:last-child': { pb: 1.25 },
} as const;

export function SettingsSaveTransferSection(): ReactNode {
  const { t } = useTranslation();
  const generatedCode = useSaveTransferStore((s) => s.generatedCode);
  const isGenerating = useSaveTransferStore((s) => s.isGenerating);
  const generateError = useSaveTransferStore((s) => s.generateError);
  const setRedeemSheetOpen = useSaveTransferStore((s) => s.setRedeemSheetOpen);

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }} data-testid="settings-save-transfer-section">
      <CardContent sx={CARD_STACK_SX}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.25 }}
        >
          {t('saveTransfer.settings.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
          {t('saveTransfer.settings.desc')}
        </Typography>
        <SaveTransferButtons
          isGenerating={isGenerating}
          onGenerate={() => void generateSaveTransferCode('settings', false)}
          onOpenRedeem={() => setRedeemSheetOpen(true)}
        />
        {generatedCode ? <CodeResultBanner code={generatedCode} /> : null}
        {generateError ? (
          <Alert severity="warning" sx={{ py: 0.5 }} data-testid="settings-transfer-error">
            {t(
              resolveGenerateErrorKey(
                generateError,
                typeof navigator === 'undefined' || navigator.onLine !== false,
              ),
            )}
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
