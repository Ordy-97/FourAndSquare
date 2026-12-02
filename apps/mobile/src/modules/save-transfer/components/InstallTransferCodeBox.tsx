import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'react-i18next';
import { generateSaveTransferCode } from '../hooks/useSaveTransferActions.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';

export interface InstallTransferCodeBoxProps {
  readonly open: boolean;
}

const BOX_SX = {
  mt: 1,
  p: 1,
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'action.hover',
} as const;

function CodeHeaderRow({
  code,
  isGenerating,
  copied,
  onCopy,
}: {
  readonly code: string | null;
  readonly isGenerating: boolean;
  readonly copied: boolean;
  readonly onCopy: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
          {t('saveTransfer.installCode.label')}
        </Typography>
        <Typography
          variant="subtitle1"
          data-testid="install-transfer-code"
          sx={{ fontWeight: 800, letterSpacing: '0.12em', fontFamily: 'monospace' }}
        >
          {isGenerating || !code ? '...' : code}
        </Typography>
      </Box>
      <Button
        size="small"
        variant="outlined"
        disabled={!code}
        startIcon={copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
        onClick={onCopy}
        data-testid="install-transfer-copy-btn"
        sx={{ minHeight: 36, flexShrink: 0 }}
      >
        {copied ? t('saveTransfer.installCode.copied') : t('saveTransfer.installCode.copy')}
      </Button>
    </Box>
  );
}

export function InstallTransferCodeBox({ open }: InstallTransferCodeBoxProps): ReactNode {
  const { t } = useTranslation();
  const generatedCode = useSaveTransferStore((s) => s.generatedCode);
  const isGenerating = useSaveTransferStore((s) => s.isGenerating);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
    void generateSaveTransferCode('install', true);
  }, [open]);

  if (!open) return null;

  const handleCopy = () => {
    if (!generatedCode) return;
    void navigator.clipboard?.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Box sx={BOX_SX} data-testid="install-transfer-code-box">
      <CodeHeaderRow
        code={generatedCode}
        isGenerating={isGenerating}
        copied={copied}
        onCopy={handleCopy}
      />
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mt: 0.5, lineHeight: 1.2 }}
      >
        {t('saveTransfer.installCode.hint')}
      </Typography>
    </Box>
  );
}
