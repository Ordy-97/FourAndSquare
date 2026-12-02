import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import {
  FEEDBACK_CATEGORY_OPTIONS,
  FEEDBACK_CONFIG,
  type FeedbackCategory,
} from '../config/feedbackConfig.js';
import type { FeedbackSubmitStatus } from '../hooks/useFeedbackSubmit.js';

export function SheetHeader({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          {t('feedback.sheet.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('feedback.sheet.subtitle')}
        </Typography>
      </Box>
      <IconButton
        onClick={onClose}
        aria-label={t('feedback.sheet.close')}
        data-testid="feedback-sheet-close"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <CloseIcon />
      </IconButton>
    </Box>
  );
}

export function CategoryChips({
  selected,
  onToggle,
}: {
  readonly selected: readonly FeedbackCategory[];
  readonly onToggle: (cat: FeedbackCategory) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
        {t('feedback.sheet.categoriesLabel')}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {FEEDBACK_CATEGORY_OPTIONS.map((opt) => {
          const active = selected.includes(opt.id);
          return (
            <Chip
              key={opt.id}
              label={t(opt.labelKey)}
              color={active ? 'primary' : 'default'}
              variant={active ? 'filled' : 'outlined'}
              clickable
              onClick={() => onToggle(opt.id)}
              data-testid={`feedback-category-${opt.id}`}
              sx={{ minHeight: 36, fontWeight: 600 }}
            />
          );
        })}
      </Box>
    </Box>
  );
}

export function SheetMessageField({
  message,
  onChange,
}: {
  readonly message: string;
  readonly onChange: (value: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <TextField
        fullWidth
        multiline
        minRows={3}
        maxRows={5}
        label={t('feedback.sheet.messageLabel')}
        placeholder={t('feedback.sheet.messagePlaceholder')}
        value={message}
        onChange={(e) => onChange(e.target.value)}
        inputProps={{
          maxLength: FEEDBACK_CONFIG.messageMaxLength,
          'data-testid': 'feedback-message-input',
        }}
        sx={{ mb: 0.5 }}
      />
      <Typography
        variant="caption"
        color="text.secondary"
        data-testid="feedback-char-counter"
        sx={{ display: 'block', textAlign: 'right', mb: 1.5 }}
      >
        {t('feedback.sheet.charCounter', {
          count: message.length,
          max: FEEDBACK_CONFIG.messageMaxLength,
        })}
      </Typography>
    </>
  );
}

export function SheetConfirmation({
  status,
}: {
  readonly status: FeedbackSubmitStatus;
}): ReactNode {
  const { t } = useTranslation();
  if (status !== 'sent' && status !== 'queued' && status !== 'error') return null;

  const key =
    status === 'sent'
      ? 'feedback.sheet.sentConfirmation'
      : status === 'queued'
        ? 'feedback.sheet.queuedConfirmation'
        : 'feedback.sheet.errorConfirmation';

  return (
    <Alert
      severity={status === 'error' ? 'error' : status === 'queued' ? 'info' : 'success'}
      data-testid="feedback-confirmation"
      sx={{ mb: 1.5 }}
    >
      {t(key)}
    </Alert>
  );
}
