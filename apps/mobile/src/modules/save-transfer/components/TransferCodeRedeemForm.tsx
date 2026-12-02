import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import RestoreIcon from '@mui/icons-material/Restore';
import { useTranslation } from 'react-i18next';
import { SAVE_TRANSFER_CONFIG } from '../config/saveTransferConfig.js';
import { isValidTransferCode, normalizeTransferCode } from '../model/index.js';

const CODE_INPUT_STYLE = {
  fontFamily: 'monospace',
  letterSpacing: '0.16em',
  fontWeight: 700,
  textTransform: 'uppercase' as const,
};

interface RedeemFormProps {
  readonly code: string;
  readonly submitting: boolean;
  readonly errorKey: string | null;
  readonly onCodeChange: (val: string) => void;
  readonly onSubmit: () => void;
}

function RedeemSubmitButton({
  disabled,
  submitting,
  onSubmit,
}: {
  readonly disabled: boolean;
  readonly submitting: boolean;
  readonly onSubmit: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      fullWidth
      disabled={disabled}
      startIcon={<RestoreIcon />}
      onClick={onSubmit}
      data-testid="transfer-redeem-submit"
      sx={{ borderRadius: '50px', minHeight: 48, fontWeight: 700 }}
    >
      {submitting ? t('saveTransfer.redeemSheet.submitting') : t('saveTransfer.redeemSheet.submit')}
    </Button>
  );
}

export function TransferCodeRedeemForm({
  code,
  submitting,
  errorKey,
  onCodeChange,
  onSubmit,
}: RedeemFormProps): ReactNode {
  const { t } = useTranslation();
  const onChange = (raw: string) =>
    onCodeChange(normalizeTransferCode(raw).slice(0, SAVE_TRANSFER_CONFIG.codeLength));
  const inputProps = {
    maxLength: SAVE_TRANSFER_CONFIG.codeLength,
    'data-testid': 'transfer-redeem-input',
    style: CODE_INPUT_STYLE,
  };

  return (
    <>
      <TextField
        fullWidth
        size="small"
        label={t('saveTransfer.redeemSheet.codeLabel')}
        placeholder={t('saveTransfer.redeemSheet.codePlaceholder')}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        inputProps={inputProps}
        sx={{ my: 1 }}
      />
      {errorKey ? (
        <Alert severity="error" data-testid="transfer-redeem-error" sx={{ mb: 1, py: 0.5 }}>
          {t(errorKey)}
        </Alert>
      ) : null}
      <RedeemSubmitButton
        disabled={!isValidTransferCode(code) || submitting}
        submitting={submitting}
        onSubmit={onSubmit}
      />
    </>
  );
}
