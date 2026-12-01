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
    <Alert severity="success" data-testid="settings-transfer-code-alert">
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.75 }}>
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
          sx={{ whiteSpace: 'nowrap' }}
        >
          {copied ? t('saveTransfer.settings.copied') : t('saveTransfer.settings.copyCode')}
        </Button>
      </Box>
    </Alert>
  );
}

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
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      <Button
        variant="outlined"
        color="primary"
        size="small"
        disabled={isGenerating}
        startIcon={<CloudUploadOutlinedIcon />}
        onClick={onGenerate}
        data-testid="settings-transfer-generate-btn"
        sx={{ minHeight: 40 }}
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
        sx={{ minHeight: 40 }}
      >
        {t('saveTransfer.settings.redeemBtn')}
      </Button>
    </Box>
  );
}

export function SettingsSaveTransferSection(): ReactNode {
  const { t } = useTranslation();
  const generatedCode = useSaveTransferStore((s) => s.generatedCode);
  const isGenerating = useSaveTransferStore((s) => s.isGenerating);
  const generateError = useSaveTransferStore((s) => s.generateError);
  const setRedeemSheetOpen = useSaveTransferStore((s) => s.setRedeemSheetOpen);

  return (
    <Card variant="outlined" data-testid="settings-save-transfer-section">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {t('saveTransfer.settings.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('saveTransfer.settings.desc')}
        </Typography>
        <SaveTransferButtons
          isGenerating={isGenerating}
          onGenerate={() => void generateSaveTransferCode('settings', false)}
          onOpenRedeem={() => setRedeemSheetOpen(true)}
        />
        {generatedCode ? <CodeResultBanner code={generatedCode} /> : null}
        {generateError ? (
          <Alert severity="warning" data-testid="settings-transfer-error">
            {t('saveTransfer.settings.generateError')}
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
